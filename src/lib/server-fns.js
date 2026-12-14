import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { asArray, maskName } from "@/lib/server/shared.server";

const PUBLIC_SHIPMENT_FIELDS = [
  "id",
  "tracking_number",
  "status",
  "service_type",
  "shipping_method",
  "priority",
  "origin_city",
  "origin_country",
  "destination_city",
  "destination_country",
  "last_location",
  "last_update_at",
  "estimated_delivery",
  "delivered_at",
  "created_date",
  "weight_kg",
  "package_count",
  "contents",
  "customs_status",
  "is_demo",
];

function publicShipment(shipment) {
  const out = {};
  PUBLIC_SHIPMENT_FIELDS.forEach((field) => {
    out[field] = shipment[field] ?? null;
  });
  out.recipient_name = maskName(shipment.recipient_name);
  return out;
}

function publicEvent(event) {
  return {
    id: event.id,
    status: event.status,
    description: event.description ?? "",
    location_name: event.location_name ?? "",
    city: event.city ?? "",
    country: event.country ?? "",
    lat: event.lat ?? null,
    lng: event.lng ?? null,
    occurred_at: event.occurred_at,
  };
}

// Public tracking. Returns only what the customer may see: no personal
// contact details, no addresses, no internal notes.
export const trackShipment = createServerFn({ method: "POST" })
  .validator(z.object({ number: z.string().trim().min(3).max(40) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const number = data.number.trim().toUpperCase();
    const found = asArray(await base44.entities.Shipment.filter({ tracking_number: number }, { limit: 1 }));
    if (!found.length) return { found: false };
    const shipment = found[0];
    const events = asArray(
      await base44.entities.ShipmentEvent.filter({ shipment_id: shipment.id }, { sort: "occurred_at" }),
    );
    // Only the shipment's own public history is returned.
    return {
      found: true,
      shipment: publicShipment(shipment),
      events: events.filter((event) => event.visibility !== "internal").map(publicEvent),
    };
  });

// Website enquiry form (also used by the customer portal).
export const submitEnquiry = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().trim().min(2).max(120),
      email: z.string().trim().email().max(160),
      phone: z.string().trim().max(40).optional().default(""),
      subject: z.string().trim().min(2).max(160),
      message: z.string().trim().min(5).max(4000),
      type: z.enum(["general", "quote", "shipment", "claim"]).optional().default("general"),
      source: z.enum(["website", "portal"]).optional().default("website"),
      reference: z.string().trim().max(60).optional().default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const ticket = await base44.entities.SupportTicket.create({
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
      subject: data.subject,
      message: data.message,
      type: data.type,
      source: data.source,
      reference: data.reference,
      status: "new",
    });
    return { id: ticket.id, reference: ticket.id.slice(0, 8).toUpperCase() };
  });

// ---- Customer portal ----

export const customerOverview = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const base44 = context.getBase44().asServiceRole;
    const email = (context.user.email || "").toLowerCase();
    const [shipmentsRaw, notificationsRaw] = await Promise.all([
      base44.entities.Shipment.filter(
        { $or: [{ customer_email: email }, { created_by_id: context.user.id }] },
        { sort: "-created_date", limit: 60 },
      ),
      base44.entities.Notification.filter({ user_email: email }, { sort: "-created_date", limit: 12 }),
    ]);
    const shipments = asArray(shipmentsRaw);
    const notifications = asArray(notificationsRaw);
    const active = shipments.filter((s) => !["delivered", "cancelled", "returned"].includes(s.status)).length;

    return {
      user: { id: context.user.id, full_name: context.user.full_name, email: context.user.email },
      shipments: shipments.map((s) => ({
        id: s.id,
        tracking_number: s.tracking_number,
        status: s.status,
        service_type: s.service_type,
        shipping_method: s.shipping_method,
        origin_city: s.origin_city,
        origin_country: s.origin_country,
        destination_city: s.destination_city,
        destination_country: s.destination_country,
        last_location: s.last_location,
        last_update_at: s.last_update_at,
        estimated_delivery: s.estimated_delivery,
        delivered_at: s.delivered_at,
        created_date: s.created_date,
        recipient_name: s.recipient_name,
      })),
      notifications,
      stats: {
        total: shipments.length,
        active,
        delivered: shipments.filter((s) => s.status === "delivered").length,
      },
    };
  });

export const customerShipment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const email = (context.user.email || "").toLowerCase();
    const shipment = await base44.entities.Shipment.get(data.id).catch(() => null);
    if (!shipment) return { found: false };
    const owns = shipment.customer_email?.toLowerCase() === email || shipment.created_by_id === context.user.id;
    if (!owns) return { found: false };

    const events = asArray(
      await base44.entities.ShipmentEvent.filter({ shipment_id: shipment.id }, { sort: "occurred_at" }),
    );

    return {
      found: true,
      shipment: {
        ...publicShipment(shipment),
        recipient_name: shipment.recipient_name,
        recipient_address: shipment.recipient_address,
        recipient_phone: shipment.recipient_phone,
        sender_name: shipment.sender_name,
        sender_city: shipment.origin_city,
        destination_facility_name: shipment.destination_facility_name,
        assigned_driver_name: shipment.assigned_driver_name,
        currency: shipment.currency,
        declared_value: shipment.declared_value,
        customs_reference: shipment.customs_reference,
      },
      events: events.filter((event) => event.visibility !== "internal").map(publicEvent),
    };
  });