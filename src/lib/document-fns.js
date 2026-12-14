import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { assertStaff, logAudit } from "@/lib/server/shared.server";

const MAX_DOCS = 50;

function safeName(name) {
  const cleaned = String(name || "file")
    .normalize("NFKD")
    .replace(/[^\w.\- ]+/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
  return cleaned || "file";
}

async function storage() {
  const { getSupabaseAdmin, DOCUMENTS_BUCKET } = await import("@/lib/server/supabase.server");
  return getSupabaseAdmin().storage.from(DOCUMENTS_BUCKET);
}

// Step 1 of an upload: staff get a one-time signed URL to put the file straight into private storage.
export const opsDocumentUploadUrl = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64), filename: z.string().min(1).max(200) }))
  .handler(async ({ data, context }) => {
    assertStaff(context.user);
    const db = context.getDb();
    const shipment = await db.entities.Shipment.get(data.id).catch(() => null);
    if (!shipment) throw Object.assign(new Error("Shipment not found"), { status: 404 });
    const path = `${shipment.id}/${Date.now()}-${safeName(data.filename)}`;
    const { data: signed, error } = await (await storage()).createSignedUploadUrl(path);
    if (error) throw Object.assign(new Error(error.message), { status: 500 });
    return { path: signed.path, token: signed.token };
  });

// Step 2: once the file is stored, record it on the shipment.
export const opsAttachDocument = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({ id: z.string().min(1).max(64), path: z.string().min(1).max(300), name: z.string().min(1).max(200) }),
  )
  .handler(async ({ data, context }) => {
    const staff = assertStaff(context.user);
    const db = context.getDb();
    const shipment = await db.entities.Shipment.get(data.id).catch(() => null);
    if (!shipment) throw Object.assign(new Error("Shipment not found"), { status: 404 });
    if (!data.path.startsWith(`${shipment.id}/`)) throw Object.assign(new Error("Bad path"), { status: 400 });
    const documents = Array.isArray(shipment.documents) ? shipment.documents : [];
    if (documents.length >= MAX_DOCS) throw Object.assign(new Error("Too many documents"), { status: 400 });
    const next = [...documents, { name: data.name, path: data.path, uploaded_at: new Date().toISOString() }];
    const updated = await db.entities.Shipment.update(shipment.id, { documents: next });
    await logAudit(db, {
      actor: staff,
      action: "shipment.document",
      entityType: "Shipment",
      entityId: shipment.id,
      summary: `Added document to ${shipment.tracking_number}`,
      metadata: { name: data.name },
    });
    return updated;
  });

// Open a stored document through a short-lived signed link.
export const opsDocumentLink = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64), path: z.string().min(1).max(300) }))
  .handler(async ({ data, context }) => {
    assertStaff(context.user);
    const db = context.getDb();
    const shipment = await db.entities.Shipment.get(data.id).catch(() => null);
    if (!shipment) throw Object.assign(new Error("Shipment not found"), { status: 404 });
    const documents = Array.isArray(shipment.documents) ? shipment.documents : [];
    if (!documents.some((doc) => doc?.path === data.path)) throw Object.assign(new Error("Not found"), { status: 404 });
    const { data: signed, error } = await (await storage()).createSignedUrl(data.path, 300);
    if (error) throw Object.assign(new Error(error.message), { status: 500 });
    return { url: signed.signedUrl };
  });
