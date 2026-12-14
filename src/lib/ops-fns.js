import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import {
  asArray,
  assertAdmin,
  assertStaff,
  facilityLabel,
  generateTrackingNumber,
  isAdmin,
  logAudit,
  notifyCustomer,
} from "@/lib/server/shared.server";
import { ALL_STATUSES, findStatus } from "@/lib/statuses";

const STATUS_VALUES = ALL_STATUSES.map((status) => status.value);
const DRIVER_STATUSES = ["out_for_delivery", "delivered", "delivery_failed", "on_hold"];

const SHIPMENT_FIELDS = [
  "service_type",
  "shipping_method",
  "priority",
  "origin_country",
  "origin_city",
  "origin_facility_id",
  "origin_facility_name",
  "destination_country",
  "destination_city",
  "destination_facility_id",
  "destination_facility_name",
  "sender_name",
  "sender_company",
  "sender_phone",
  "sender_email",
  "sender_address",
  "recipient_name",
  "recipient_company",
  "recipient_phone",
  "recipient_email",
  "recipient_address",
  "package_count",
  "weight_kg",
  "dimensions",
  "declared_value",
  "currency",
  "contents",
  "customs_status",
  "customs_reference",
  "assigned_driver_id",
  "assigned_driver_name",
  "current_facility_id",
  "current_facility_name",
  "estimated_delivery",
  "internal_notes",
  "customer_email",
  "documents",
  "is_demo",
];

function pickShipment(input) {
  const out = {};
  SHIPMENT_FIELDS.forEach((field) => {
    const value = input?.[field];
    if (value === undefined || value === null || value === "") return;
    out[field] = value;
  });
  return out;
}

function locationLabel(city, country) {
  return [city, country].filter(Boolean).join(", ");
}

async function createEvent(base44, { shipment, status, description, location, facility, occurredAt, staff, internalNote, visibility }) {
  return base44.entities.ShipmentEvent.create({
    shipment_id: shipment.id,
    tracking_number: shipment.tracking_number,
    status,
    title: findStatus(status)?.en ?? status,
    description: description ?? "",
    location_name: location ?? "",
    facility_id: facility?.id ?? "",
    city: facility?.city ?? "",
    country: facility?.country ?? "",
    lat: facility?.lat ?? null,
    lng: facility?.lng ?? null,
    occurred_at: occurredAt,
    recorded_by_name: staff?.full_name ?? "System",
    recorded_by_email: staff?.email ?? "",
    internal_note: internalNote ?? "",
    visibility: visibility ?? "customer",
  });
}

async function getDriverForUser(base44, user) {
  const email = (user.email || "").toLowerCase();
  const drivers = asArray(await base44.entities.Driver.filter({ user_email: email }, { limit: 1 }));
  return drivers[0] ?? null;
}

export const opsOverview = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertStaff(context.user);

    const today = new Date().toISOString().slice(0, 10);
    const [statusAggregate, delayed, recentEventsRaw, ticketsRaw] = await Promise.all([
      base44.entities.Shipment.aggregate({ query: {}, groupBy: "status" }),
      base44.entities.Shipment.count({
        estimated_delivery: { $lt: today },
        status: { $nin: ["delivered", "cancelled", "returned"] },
      }),
      base44.entities.ShipmentEvent.list("-occurred_at", 8),
      base44.entities.SupportTicket.filter({ status: "new" }, { limit: 5 }),
    ]);

    const byStatus = (statusAggregate?.rows ?? []).map((row) => ({ status: row.status, count: row.count ?? 0 }));
    const countFor = (value) => byStatus.find((row) => row.status === value)?.count ?? 0;
    const total = byStatus.reduce((sum, row) => sum + row.count, 0);
    const recentEvents = asArray(recentEventsRaw);
    const tickets = asArray(ticketsRaw);

    const driver = staff.staff_role === "driver" && !isAdmin(staff) ? await getDriverForUser(base44, staff) : null;
    let assigned = null;
    if (driver) {
      assigned = asArray(
        await base44.entities.Shipment.filter(
          { assigned_driver_id: driver.id, status: { $nin: ["delivered", "cancelled", "returned"] } },
          { sort: "-created_date", limit: 20 },
        ),
      );
    }

    return {
      stats: {
        total,
        inTransit: countFor("in_transit") + countFor("dispatched"),
        awaitingCollection: countFor("awaiting_collection"),
        delivered: countFor("delivered"),
        delayed,
        outForDelivery: countFor("out_for_delivery"),
      },
      byStatus,
      recentEvents,
      newEnquiries: tickets.length,
      assigned: assigned
        ? assigned.map((s) => ({
            id: s.id,
            tracking_number: s.tracking_number,
            status: s.status,
            recipient_name: s.recipient_name,
            recipient_address: s.recipient_address,
            destination_city: s.destination_city,
            estimated_delivery: s.estimated_delivery,
          }))
        : null,
      isDriverOnly: Boolean(driver),
    };
  });

export const opsListShipments = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      q: z.string().trim().max(80).optional().default(""),
      status: z.string().trim().max(40).optional().default(""),
      service_type: z.string().trim().max(40).optional().default(""),
      origin: z.string().trim().max(60).optional().default(""),
      destination: z.string().trim().max(60).optional().default(""),
      from: z.string().trim().max(20).optional().default(""),
      to: z.string().trim().max(20).optional().default(""),
      cursor: z.string().max(200).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertStaff(context.user);

    const query = {};
    if (data.status) query.status = data.status;
    if (data.service_type) query.service_type = data.service_type;
    if (data.origin) query.origin_city = data.origin;
    if (data.destination) query.destination_city = data.destination;
    if (data.from || data.to) {
      query.created_date = {};
      if (data.from) query.created_date.$gte = data.from;
      if (data.to) query.created_date.$lte = `${data.to}T23:59:59.999Z`;
    }
    if (data.q) {
      query.$or = [
        { tracking_number: { $regex: data.q } },
        { recipient_name: { $regex: data.q } },
        { sender_name: { $regex: data.q } },
        { recipient_phone: { $regex: data.q } },
      ];
    }

    if (staff.staff_role === "driver" && !isAdmin(staff)) {
      const driver = await getDriverForUser(base44, staff);
      query.assigned_driver_id = driver?.id ?? "__none__";
    }

    const page = await base44.entities.Shipment.filter(query, {
      sort: "-created_date",
      limit: 25,
      ...(data.cursor ? { cursor: data.cursor } : {}),
    });

    return {
      items: asArray(page),
      next_cursor: page?.next_cursor ?? null,
      has_more: Boolean(page?.has_more),
    };
  });

export const opsGetShipment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertStaff(context.user);
    const shipment = await base44.entities.Shipment.get(data.id).catch(() => null);
    if (!shipment) return { found: false };

    const [eventsRaw, facilitiesRaw, driversRaw] = await Promise.all([
      base44.entities.ShipmentEvent.filter({ shipment_id: shipment.id }, { sort: "occurred_at" }),
      base44.entities.Facility.list("name", 100),
      base44.entities.Driver.list("full_name", 100),
    ]);
    const events = asArray(eventsRaw);
    const facilities = asArray(facilitiesRaw);
    const drivers = asArray(driversRaw);

    return {
      found: true,
      shipment,
      events,
      facilities: facilities.map((f) => ({ id: f.id, name: f.name, city: f.city, country: f.country, type: f.type })),
      drivers: drivers.map((d) => ({ id: d.id, full_name: d.full_name, status: d.status })),
      permissions: {
        isAdmin: isAdmin(staff),
        isDriverOnly: staff.staff_role === "driver" && !isAdmin(staff),
        allowedStatuses: staff.staff_role === "driver" && !isAdmin(staff) ? DRIVER_STATUSES : STATUS_VALUES,
      },
    };
  });

export const opsCreateShipment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ data: z.record(z.string(), z.any()) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertStaff(context.user);
    if (staff.staff_role === "driver" && !isAdmin(staff)) {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }

    const settings = asArray(await base44.entities.AppSettings.list("-created_date", 1))[0];
    const payload = pickShipment(data.data);
    if (!payload.recipient_name) throw Object.assign(new Error("Recipient name is required"), { status: 400 });

    const now = new Date().toISOString();
    const trackingNumber = await generateTrackingNumber(base44, settings?.tracking_prefix || "NB");
    const status = STATUS_VALUES.includes(data.data.status) ? data.data.status : "created";

    const shipment = await base44.entities.Shipment.create({
      ...payload,
      tracking_number: trackingNumber,
      status,
      last_update_at: now,
      last_location:
        payload.current_facility_name || locationLabel(payload.origin_city, payload.origin_country) || "Origin",
      is_demo: false,
    });

    await createEvent(base44, {
      shipment,
      status,
      description: "",
      location: shipment.last_location,
      occurredAt: now,
      staff,
      visibility: "customer",
    });

    await logAudit(base44, {
      actor: staff,
      action: "shipment.create",
      entityType: "Shipment",
      entityId: shipment.id,
      summary: `Created shipment ${trackingNumber}`,
      metadata: { tracking_number: trackingNumber },
    });

    await notifyCustomer(
      base44,
      shipment,
      `Shipment ${trackingNumber} created`,
      `Your shipment to ${shipment.destination_city || "its destination"} has been created and is awaiting collection.`,
    );

    return { id: shipment.id, tracking_number: trackingNumber };
  });

export const opsUpdateShipment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64), patch: z.record(z.string(), z.any()) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertStaff(context.user);
    const shipment = await base44.entities.Shipment.get(data.id).catch(() => null);
    if (!shipment) throw Object.assign(new Error("Shipment not found"), { status: 404 });

    const patch = pickShipment(data.patch);

    if (patch.assigned_driver_id) {
      const driver = await base44.entities.Driver.get(patch.assigned_driver_id).catch(() => null);
      patch.assigned_driver_name = driver?.full_name ?? "";
    }
    if (patch.current_facility_id) {
      const facility = await base44.entities.Facility.get(patch.current_facility_id).catch(() => null);
      patch.current_facility_name = facility?.name ?? "";
    }
    if (patch.destination_facility_id) {
      const facility = await base44.entities.Facility.get(patch.destination_facility_id).catch(() => null);
      patch.destination_facility_name = facility?.name ?? "";
    }
    if (patch.origin_facility_id) {
      const facility = await base44.entities.Facility.get(patch.origin_facility_id).catch(() => null);
      patch.origin_facility_name = facility?.name ?? "";
    }

    const statusChanged = patch.status && patch.status !== shipment.status;
    if (statusChanged) {
      const now = new Date().toISOString();
      patch.last_update_at = now;
      if (patch.status === "delivered") patch.delivered_at = now;
      await createEvent(base44, {
        shipment,
        status: patch.status,
        description: "",
        location: shipment.last_location,
        occurredAt: now,
        staff,
        visibility: "customer",
      });
      await notifyCustomer(
        base44,
        shipment,
        `Shipment ${shipment.tracking_number} updated`,
        `New status: ${findStatus(patch.status)?.en ?? patch.status}.`,
      );
    }

    const updated = await base44.entities.Shipment.update(data.id, patch);

    await logAudit(base44, {
      actor: staff,
      action: "shipment.update",
      entityType: "Shipment",
      entityId: data.id,
      summary: `Updated shipment ${shipment.tracking_number}`,
      metadata: { fields: Object.keys(patch) },
    });

    return updated;
  });

export const opsAddMovement = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      shipment_id: z.string().min(1).max(64),
      status: z.string().min(1).max(40),
      location: z.string().trim().max(160).optional().default(""),
      facility_id: z.string().trim().max(64).optional().default(""),
      description: z.string().trim().max(600).optional().default(""),
      internal_note: z.string().trim().max(600).optional().default(""),
      occurred_at: z.string().trim().max(40).optional().default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertStaff(context.user);
    if (!STATUS_VALUES.includes(data.status)) throw Object.assign(new Error("Unknown status"), { status: 400 });

    const shipment = await base44.entities.Shipment.get(data.shipment_id).catch(() => null);
    if (!shipment) throw Object.assign(new Error("Shipment not found"), { status: 404 });

    const driverOnly = staff.staff_role === "driver" && !isAdmin(staff);
    if (driverOnly) {
      const driver = await getDriverForUser(base44, staff);
      if (!driver || shipment.assigned_driver_id !== driver.id) {
        throw Object.assign(new Error("Forbidden"), { status: 403 });
      }
      if (!DRIVER_STATUSES.includes(data.status)) {
        throw Object.assign(new Error("Status not permitted for drivers"), { status: 403 });
      }
    }

    const facility = data.facility_id
      ? await base44.entities.Facility.get(data.facility_id).catch(() => null)
      : null;
    const occurredAt = data.occurred_at ? new Date(data.occurred_at).toISOString() : new Date().toISOString();
    const location = data.location || facilityLabel(facility) || shipment.last_location || "";

    const event = await createEvent(base44, {
      shipment,
      status: data.status,
      description: data.description,
      location,
      facility,
      occurredAt,
      staff,
      internalNote: data.internal_note,
      visibility: "customer",
    });

    const patch = { status: data.status, last_location: location, last_update_at: occurredAt };
    if (facility) {
      patch.current_facility_id = facility.id;
      patch.current_facility_name = facility.name;
    }
    if (data.status === "delivered") patch.delivered_at = occurredAt;
    if (data.status === "customs_clearance") patch.customs_status = "in_clearance";
    if (data.status === "customs_issue") patch.customs_status = "held";

    await base44.entities.Shipment.update(shipment.id, patch);

    await logAudit(base44, {
      actor: staff,
      action: "shipment.movement",
      entityType: "Shipment",
      entityId: shipment.id,
      summary: `${shipment.tracking_number}: ${findStatus(data.status)?.en ?? data.status} at ${location || "—"}`,
      metadata: { from: shipment.last_location, to: location, status: data.status },
    });

    await notifyCustomer(
      base44,
      shipment,
      `${shipment.tracking_number} — ${findStatus(data.status)?.en ?? data.status}`,
      location ? `Location: ${location}.` : "Your shipment has a new update.",
    );

    return { event_id: event.id, status: data.status, last_location: location, last_update_at: occurredAt };
  });

export const opsDeleteShipment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertAdmin(context.user);
    const shipment = await base44.entities.Shipment.get(data.id).catch(() => null);
    if (!shipment) return { deleted: false };

    await base44.entities.ShipmentEvent.deleteMany({ shipment_id: data.id });
    await base44.entities.Shipment.delete(data.id);
    await logAudit(base44, {
      actor: staff,
      action: "shipment.delete",
      entityType: "Shipment",
      entityId: data.id,
      summary: `Deleted shipment ${shipment.tracking_number} and its history`,
    });
    return { deleted: true };
  });

// ---- Facilities ----

export const opsListFacilities = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertStaff(context.user);
    const base44 = context.getBase44().asServiceRole;
    const facilities = asArray(await base44.entities.Facility.list("name", 200));
    return { items: facilities };
  });

export const opsSaveFacility = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().max(64).optional(), data: z.record(z.string(), z.any()) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertAdmin(context.user);
    const payload = {
      name: String(data.data.name ?? "").slice(0, 120),
      code: String(data.data.code ?? "").slice(0, 20).toUpperCase(),
      type: data.data.type || "hub",
      city: String(data.data.city ?? "").slice(0, 80),
      country: String(data.data.country ?? "").slice(0, 80),
      address: String(data.data.address ?? "").slice(0, 240),
      phone: String(data.data.phone ?? "").slice(0, 40),
      contact_name: String(data.data.contact_name ?? "").slice(0, 120),
      lat: data.data.lat === "" || data.data.lat === undefined ? null : Number(data.data.lat),
      lng: data.data.lng === "" || data.data.lng === undefined ? null : Number(data.data.lng),
      is_active: data.data.is_active !== false,
    };
    if (!payload.name) throw Object.assign(new Error("Facility name is required"), { status: 400 });

    const saved = data.id
      ? await base44.entities.Facility.update(data.id, payload)
      : await base44.entities.Facility.create(payload);

    await logAudit(base44, {
      actor: staff,
      action: data.id ? "facility.update" : "facility.create",
      entityType: "Facility",
      entityId: saved.id,
      summary: `${data.id ? "Updated" : "Created"} facility ${payload.name}`,
    });
    return saved;
  });

export const opsDeleteFacility = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertAdmin(context.user);
    await base44.entities.Facility.delete(data.id);
    await logAudit(base44, {
      actor: staff,
      action: "facility.delete",
      entityType: "Facility",
      entityId: data.id,
      summary: "Deleted facility",
    });
    return { deleted: true };
  });

// ---- Drivers ----

export const opsListDrivers = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertStaff(context.user);
    const base44 = context.getBase44().asServiceRole;
    const drivers = asArray(await base44.entities.Driver.list("full_name", 200));
    return { items: drivers };
  });

export const opsSaveDriver = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().max(64).optional(), data: z.record(z.string(), z.any()) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertStaff(context.user);
    if (staff.staff_role === "driver" && !isAdmin(staff)) {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }
    const payload = {
      full_name: String(data.data.full_name ?? "").slice(0, 120),
      phone: String(data.data.phone ?? "").slice(0, 40),
      email: String(data.data.email ?? "").toLowerCase().slice(0, 160),
      license_number: String(data.data.license_number ?? "").slice(0, 60),
      vehicle_type: String(data.data.vehicle_type ?? "").slice(0, 60),
      vehicle_plate: String(data.data.vehicle_plate ?? "").slice(0, 30),
      status: data.data.status || "available",
      facility_id: String(data.data.facility_id ?? ""),
      facility_name: String(data.data.facility_name ?? "").slice(0, 120),
      user_email: String(data.data.user_email ?? "").toLowerCase().slice(0, 160),
      notes: String(data.data.notes ?? "").slice(0, 600),
      is_active: data.data.is_active !== false,
    };
    if (!payload.full_name) throw Object.assign(new Error("Driver name is required"), { status: 400 });

    const saved = data.id
      ? await base44.entities.Driver.update(data.id, payload)
      : await base44.entities.Driver.create(payload);

    await logAudit(base44, {
      actor: staff,
      action: data.id ? "driver.update" : "driver.create",
      entityType: "Driver",
      entityId: saved.id,
      summary: `${data.id ? "Updated" : "Created"} driver ${payload.full_name}`,
    });
    return saved;
  });

export const opsDeleteDriver = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertAdmin(context.user);
    await base44.entities.Driver.delete(data.id);
    await logAudit(base44, {
      actor: staff,
      action: "driver.delete",
      entityType: "Driver",
      entityId: data.id,
      summary: "Deleted driver",
    });
    return { deleted: true };
  });

// ---- Customers ----

export const opsListCustomers = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertStaff(context.user);
    const base44 = context.getBase44().asServiceRole;
    const customers = asArray(await base44.entities.Customer.list("-created_date", 200));
    const tickets = asArray(await base44.entities.SupportTicket.list("-created_date", 40));
    return { items: customers, tickets };
  });

export const opsSaveCustomer = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().max(64).optional(), data: z.record(z.string(), z.any()) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertStaff(context.user);
    const payload = {
      name: String(data.data.name ?? "").slice(0, 120),
      company: String(data.data.company ?? "").slice(0, 120),
      email: String(data.data.email ?? "").toLowerCase().slice(0, 160),
      phone: String(data.data.phone ?? "").slice(0, 40),
      country: String(data.data.country ?? "").slice(0, 80),
      city: String(data.data.city ?? "").slice(0, 80),
      address: String(data.data.address ?? "").slice(0, 240),
      type: data.data.type || "sender",
      notes: String(data.data.notes ?? "").slice(0, 600),
    };
    if (!payload.name) throw Object.assign(new Error("Customer name is required"), { status: 400 });

    const saved = data.id
      ? await base44.entities.Customer.update(data.id, payload)
      : await base44.entities.Customer.create(payload);

    await logAudit(base44, {
      actor: staff,
      action: data.id ? "customer.update" : "customer.create",
      entityType: "Customer",
      entityId: saved.id,
      summary: `${data.id ? "Updated" : "Created"} customer ${payload.name}`,
    });
    return saved;
  });

export const opsDeleteCustomer = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertAdmin(context.user);
    await base44.entities.Customer.delete(data.id);
    await logAudit(base44, {
      actor: staff,
      action: "customer.delete",
      entityType: "Customer",
      entityId: data.id,
      summary: "Deleted customer",
    });
    return { deleted: true };
  });

export const opsUpdateTicket = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().min(1).max(64),
      status: z.enum(["new", "in_progress", "resolved", "closed"]).optional(),
      admin_reply: z.string().trim().max(2000).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertStaff(context.user);
    const patch = {};
    if (data.status) patch.status = data.status;
    if (data.admin_reply !== undefined) patch.admin_reply = data.admin_reply;
    const updated = await base44.entities.SupportTicket.update(data.id, patch);
    await logAudit(base44, {
      actor: staff,
      action: "ticket.update",
      entityType: "SupportTicket",
      entityId: data.id,
      summary: `Updated enquiry (${data.status ?? "reply"})`,
    });
    return updated;
  });

// ---- Reports ----

export const opsReports = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44().asServiceRole;
    assertStaff(context.user);

    const [statusAggregate, serviceAggregate, destinationAggregate, monthly] = await Promise.all([
      base44.entities.Shipment.aggregate({ query: {}, groupBy: "status" }),
      base44.entities.Shipment.aggregate({ query: {}, groupBy: "service_type" }),
      base44.entities.Shipment.aggregate({ query: {}, groupBy: "destination_city" }),
      base44.entities.Shipment.aggregate({ query: {}, dateBucket: { field: "created_date", unit: "month" } }),
    ]);

    const byStatus = (statusAggregate?.rows ?? []).map((row) => ({ key: row.status, count: row.count ?? 0 }));
    const byService = (serviceAggregate?.rows ?? []).map((row) => ({ key: row.service_type, count: row.count ?? 0 }));
    const byDestination = (destinationAggregate?.rows ?? [])
      .map((row) => ({ key: row.destination_city || "—", count: row.count ?? 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const monthlyRows = (monthly?.rows ?? [])
      .map((row) => {
        const label = row.date ?? row.bucket ?? row._id ?? row.created_date ?? row.month ?? "";
        return { key: typeof label === "string" ? label : String(label ?? ""), count: row.count ?? 0 };
      })
      .filter((row) => row.key)
      .slice(-6);

    const total = byStatus.reduce((sum, row) => sum + row.count, 0);
    const delivered = byStatus.find((row) => row.key === "delivered")?.count ?? 0;

    return { byStatus, byService, byDestination, monthly: monthlyRows, total, delivered };
  });

// ---- Team ----

export const opsListEmployees = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertAdmin(context.user);
    const base44 = context.getBase44().asServiceRole;
    const users = asArray(await base44.entities.User.list());
    return {
      items: users.map((user) => ({
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        staff_role: user.staff_role || "none",
        created_date: user.created_date,
      })),
    };
  });

export const opsSetUserRole = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      user_id: z.string().min(1).max(64),
      role: z.enum(["admin", "user"]),
      staff_role: z.enum(["none", "operations", "driver"]),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertAdmin(context.user);
    if (data.user_id === context.user.id && data.role !== "admin") {
      throw Object.assign(new Error("You cannot remove your own administrator access"), { status: 400 });
    }
    const updated = await base44.entities.User.update(data.user_id, {
      role: data.role,
      staff_role: data.staff_role,
    });
    await logAudit(base44, {
      actor: staff,
      action: "user.role",
      entityType: "User",
      entityId: data.user_id,
      summary: `Set ${updated.email} to ${data.role} / ${data.staff_role}`,
    });
    return { ok: true };
  });

export const opsInviteEmployee = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      email: z.string().trim().email().max(160),
      staff_role: z.enum(["none", "operations", "driver"]),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertAdmin(context.user);
    const email = data.email.toLowerCase();
    const invited = await base44.users.inviteUser(email, "user");
    const invitedId = invited?.id ?? invited?.user?.id;
    if (invitedId) {
      await base44.entities.User.update(invitedId, { staff_role: data.staff_role });
    }
    await logAudit(base44, {
      actor: staff,
      action: "user.invite",
      entityType: "User",
      entityId: invitedId ?? "",
      summary: `Invited ${email} as ${data.staff_role}`,
    });
    return { ok: true, roleAssigned: Boolean(invitedId) };
  });

// ---- Settings ----

export const opsGetSettings = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertStaff(context.user);
    const base44 = context.getBase44().asServiceRole;
    const record = asArray(await base44.entities.AppSettings.list("-created_date", 1))[0] ?? null;
    return { settings: record, isAdmin: isAdmin(context.user) };
  });

export const opsSaveSettings = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ data: z.record(z.string(), z.any()) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const staff = assertAdmin(context.user);
    const existing = asArray(await base44.entities.AppSettings.list("-created_date", 1))[0];
    const payload = {
      company_name: String(data.data.company_name ?? "").slice(0, 120),
      support_email: String(data.data.support_email ?? "").slice(0, 160),
      support_phone: String(data.data.support_phone ?? "").slice(0, 40),
      whatsapp: String(data.data.whatsapp ?? "").slice(0, 40),
      address: {
        en: String(data.data.address_en ?? "").slice(0, 160),
        ar: String(data.data.address_ar ?? "").slice(0, 160),
      },
      hours: {
        en: String(data.data.hours_en ?? "").slice(0, 120),
        ar: String(data.data.hours_ar ?? "").slice(0, 120),
      },
      tracking_prefix: String(data.data.tracking_prefix ?? "NB").slice(0, 4).toUpperCase(),
      default_currency: String(data.data.default_currency ?? "EGP").slice(0, 6),
      default_origin_country: String(data.data.default_origin_country ?? "Egypt").slice(0, 80),
      notify_customers_on_movement: data.data.notify_customers_on_movement !== false,
      social: {
        linkedin: String(data.data.linkedin ?? "").slice(0, 240),
        facebook: String(data.data.facebook ?? "").slice(0, 240),
        instagram: String(data.data.instagram ?? "").slice(0, 240),
      },
    };
    const saved = existing
      ? await base44.entities.AppSettings.update(existing.id, payload)
      : await base44.entities.AppSettings.create(payload);

    await logAudit(base44, {
      actor: staff,
      action: "settings.update",
      entityType: "AppSettings",
      entityId: saved.id,
      summary: "Updated company settings",
    });
    return saved;
  });