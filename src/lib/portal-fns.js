import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { asArray } from "@/lib/server/shared.server";

// ---- Public ----

// Company details shown on the public site (edited in the staff dashboard's Settings).
export const getSiteSettings = createServerFn({ method: "POST" }).handler(async ({ context }) => {
  const db = context.getDb();
  const record = asArray(await db.entities.AppSettings.list("-created_date", 1))[0] ?? null;
  if (!record) return null;
  const { company_name, support_email, support_phone, whatsapp, address, hours, tracking_prefix, default_currency, social } = record;
  return { company_name, support_email, support_phone, whatsapp, address, hours, tracking_prefix, default_currency, social };
});

// Creates a customer account that can sign in straight away. Used when email
// confirmation is off (the default until the company's email sending is set up).
export const registerAccount = createServerFn({ method: "POST" })
  .validator(
    z.object({
      email: z.string().trim().email().max(160),
      password: z.string().min(8).max(72),
      full_name: z.string().trim().max(120).optional().default(""),
    }),
  )
  .handler(async ({ data }) => {
    const { registerWithoutEmail } = await import("@/lib/server/accounts.server");
    return registerWithoutEmail({ email: data.email.toLowerCase(), password: data.password, fullName: data.full_name });
  });

// ---- Signed-in customer ----

export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      full_name: z.string().trim().max(120).optional().default(""),
      phone: z.string().trim().max(40).optional().default(""),
      company: z.string().trim().max(120).optional().default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    const db = context.getDb();
    await db.entities.User.update(context.user.id, data);
    return { ok: true };
  });

export const portalListTickets = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const db = context.getDb();
    const email = (context.user.email || "").toLowerCase();
    const tickets = asArray(
      await db.entities.SupportTicket.filter(
        { $or: [{ created_by_id: context.user.id }, { email, source: "portal" }] },
        { sort: "-created_date", limit: 20 },
      ),
    );
    return tickets.map((ticket) => ({
      id: ticket.id,
      subject: ticket.subject,
      message: ticket.message,
      status: ticket.status,
      admin_reply: ticket.admin_reply,
      created_date: ticket.created_date,
    }));
  });

export const portalMarkNotificationsRead = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const db = context.getDb();
    const email = (context.user.email || "").toLowerCase();
    return db.entities.Notification.updateMany({ user_email: email, is_read: false }, { $set: { is_read: true } });
  });

const addressSchema = z.object({
  label: z.string().trim().max(60).optional().default(""),
  contact_name: z.string().trim().max(120).optional().default(""),
  phone: z.string().trim().max(40).optional().default(""),
  address_line: z.string().trim().max(240).optional().default(""),
  city: z.string().trim().max(80).optional().default(""),
  country: z.string().trim().max(80).optional().default(""),
  postal_code: z.string().trim().max(20).optional().default(""),
  is_default: z.boolean().optional().default(false),
});

export const portalListAddresses = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const db = context.getDb();
    return asArray(await db.entities.SavedAddress.filter({ created_by_id: context.user.id }, { sort: "-created_date", limit: 50 }));
  });

async function ownAddress(db, user, id) {
  const address = await db.entities.SavedAddress.get(id).catch(() => null);
  if (!address || address.created_by_id !== user.id) throw Object.assign(new Error("Address not found"), { status: 404 });
  return address;
}

export const portalSaveAddress = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().max(64).optional(), data: addressSchema }))
  .handler(async ({ data, context }) => {
    const db = context.getDb();
    if (data.id) {
      await ownAddress(db, context.user, data.id);
      return db.entities.SavedAddress.update(data.id, data.data);
    }
    return db.entities.SavedAddress.create(data.data);
  });

export const portalDeleteAddress = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const db = context.getDb();
    await ownAddress(db, context.user, data.id);
    return db.entities.SavedAddress.delete(data.id);
  });

// The signed-in visitor's profile. 401 when there is no valid session.
export const getMe = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => context.user);
