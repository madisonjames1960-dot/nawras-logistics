// Server-only helpers shared by the app's server functions.
export const STAFF_ROLES = ["operations", "driver"];

export function isAdmin(user) {
  return user?.role === "admin";
}

export function isStaff(user) {
  return isAdmin(user) || STAFF_ROLES.includes(user?.staff_role);
}

export function assertStaff(user) {
  if (!isStaff(user)) throw Object.assign(new Error("Forbidden"), { status: 403 });
  return user;
}

export function assertAdmin(user) {
  if (!isAdmin(user)) throw Object.assign(new Error("Forbidden"), { status: 403 });
  return user;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function randomCode(length = 8) {
  let out = "";
  for (let i = 0; i < length; i += 1) out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return out;
}

export function asArray(result) {
  if (!result) return [];
  return Array.isArray(result) ? result : result.items ?? [];
}

export async function generateTrackingNumber(base44, prefix = "NB") {
  const clean = (prefix || "NB").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4) || "NB";
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const candidate = `${clean}-${randomCode(8)}`;
    const existing = await base44.entities.Shipment.filter({ tracking_number: candidate }, { limit: 1 });
    if (!asArray(existing).length) return candidate;
  }
  return `${clean}-${randomCode(10)}`;
}

export function maskName(name) {
  if (!name) return "";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => `${part[0].toUpperCase()}${"*".repeat(Math.min(Math.max(part.length - 1, 2), 6))}`)
    .join(" ");
}

export async function logAudit(base44, { actor, action, entityType, entityId, summary, metadata }) {
  await base44.entities.AuditLog.create({
    actor_email: actor?.email ?? "system",
    actor_name: actor?.full_name ?? "System",
    action,
    entity_type: entityType,
    entity_id: entityId ?? "",
    summary,
    metadata: metadata ?? {},
  });
}

export async function notifyCustomer(base44, shipment, title, body) {
  const email = (shipment?.customer_email || "").toLowerCase();
  if (!email) return;
  await base44.entities.Notification.create({
    user_email: email,
    shipment_id: shipment.id,
    tracking_number: shipment.tracking_number,
    title,
    body,
    link: `/portal/shipments/${shipment.id}`,
    is_read: false,
  });
}

export function facilityLabel(facility) {
  if (!facility) return "";
  return facility.city ? `${facility.name} — ${facility.city}` : facility.name;
}