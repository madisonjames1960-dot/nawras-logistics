import { getSupabaseAdmin } from "@/lib/server/supabase.server";

// A small data layer over Supabase (Postgres) used by every server function
// (list, filter, get, create, update, delete, count, aggregate, updateMany,
// deleteMany), backed by Supabase Postgres. It runs only on the server.

const TABLES = {
  Shipment: "shipments",
  ShipmentEvent: "shipment_events",
  Facility: "facilities",
  Driver: "drivers",
  Customer: "customers",
  SavedAddress: "saved_addresses",
  Notification: "notifications",
  SupportTicket: "support_tickets",
  AuditLog: "audit_logs",
  AppSettings: "app_settings",
  User: "profiles",
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function fail(error, fallback = "Database error") {
  const err = new Error(error?.message || fallback);
  err.status = error?.code === "PGRST116" ? 404 : 500;
  err.cause = error;
  throw err;
}

// Escapes a value for use inside a PostgREST or() filter string.
function quote(value) {
  return `"${String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

// Turns "%" and "_" into literal characters for ilike.
function likeLiteral(value) {
  return String(value).replace(/[\\%_]/g, (c) => `\\${c}`);
}

// One field condition as PostgREST or() text, for $or groups.
function conditionText(field, condition) {
  if (condition === null) return `${field}.is.null`;
  if (typeof condition !== "object" || Array.isArray(condition)) return `${field}.eq.${quote(condition)}`;
  const parts = [];
  for (const [op, value] of Object.entries(condition)) {
    if (op === "$regex") parts.push(`${field}.ilike.${quote(`%${likeLiteral(value)}%`)}`);
    else if (op === "$eq") parts.push(`${field}.eq.${quote(value)}`);
    else if (op === "$ne") parts.push(`${field}.neq.${quote(value)}`);
    else if (op === "$gt") parts.push(`${field}.gt.${quote(value)}`);
    else if (op === "$gte") parts.push(`${field}.gte.${quote(value)}`);
    else if (op === "$lt") parts.push(`${field}.lt.${quote(value)}`);
    else if (op === "$lte") parts.push(`${field}.lte.${quote(value)}`);
    else if (op === "$in") parts.push(`${field}.in.(${value.map(quote).join(",")})`);
    else throw new Error(`Unsupported filter ${op} inside $or`);
  }
  return parts.length === 1 ? parts[0] : `and(${parts.join(",")})`;
}

function applyField(builder, field, condition) {
  if (condition === null) return builder.is(field, null);
  if (typeof condition !== "object" || Array.isArray(condition)) return builder.eq(field, condition);
  let b = builder;
  for (const [op, value] of Object.entries(condition)) {
    if (op === "$regex") b = b.ilike(field, `%${likeLiteral(value)}%`);
    else if (op === "$eq") b = b.eq(field, value);
    else if (op === "$ne") b = b.neq(field, value);
    else if (op === "$gt") b = b.gt(field, value);
    else if (op === "$gte") b = b.gte(field, value);
    else if (op === "$lt") b = b.lt(field, value);
    else if (op === "$lte") b = b.lte(field, value);
    else if (op === "$in") b = b.in(field, value);
    else if (op === "$nin") b = value.length ? b.not(field, "in", `(${value.map(quote).join(",")})`) : b;
    else throw new Error(`Unsupported filter ${op}`);
  }
  return b;
}

// Applies a query object ({ field: value, field: { $op: value }, $or: [...] }).
function applyQuery(builder, query = {}, idColumns = new Set()) {
  let b = builder;
  for (const [field, condition] of Object.entries(query)) {
    if (field === "$or") {
      const parts = condition.map((group) => {
        const inner = Object.entries(group)
          // A uuid column can't hold a non-uuid value, so such a branch can never match.
          .filter(([f, c]) => !(idColumns.has(f) && typeof c === "string" && !UUID.test(c)))
          .map(([f, c]) => conditionText(f, c));
        return inner.length === Object.keys(group).length ? (inner.length === 1 ? inner[0] : `and(${inner.join(",")})`) : null;
      });
      const usable = parts.filter(Boolean);
      b = usable.length ? b.or(usable.join(",")) : b.eq("id", "00000000-0000-0000-0000-000000000000");
      continue;
    }
    if (idColumns.has(field) && typeof condition === "string" && !UUID.test(condition)) {
      b = b.eq("id", "00000000-0000-0000-0000-000000000000");
      continue;
    }
    b = applyField(b, field, condition);
  }
  return b;
}

function applySort(builder, sort) {
  if (!sort) return builder;
  const desc = sort.startsWith("-");
  return builder.order(desc ? sort.slice(1) : sort, { ascending: !desc, nullsFirst: false });
}

// Columns that hold uuids, per table (used to skip impossible matches instead of erroring).
const UUID_COLUMNS = {
  shipment_events: new Set(["id", "shipment_id", "created_by_id"]),
  profiles: new Set(["id"]),
};
const idColumnsFor = (table) => UUID_COLUMNS[table] ?? new Set(["id", "created_by_id"]);

// Rows come back as an array carrying next_cursor and has_more, for paging.
function page(rows, offset, limit) {
  const items = rows.slice(0, limit);
  const hasMore = rows.length > limit;
  return Object.assign(items, { has_more: hasMore, next_cursor: hasMore ? String(offset + limit) : null });
}

function cleanRecord(data) {
  const out = {};
  for (const [key, value] of Object.entries(data ?? {})) {
    if (value === undefined) continue;
    if (["id", "created_date", "updated_date"].includes(key)) continue;
    // Date-only and timestamp columns reject empty strings.
    out[key] = value === "" && /(_at|_date|^estimated_delivery)$/.test(key) ? null : value;
  }
  return out;
}

function entity(name, table, actor) {
  const db = () => getSupabaseAdmin();
  const idColumns = idColumnsFor(table);
  const validId = (id) => !idColumns.has("id") || UUID.test(String(id));

  return {
    async list(sort, limit = 50) {
      const { data, error } = await applySort(db().from(table).select("*"), sort).limit(limit);
      if (error) fail(error);
      return data;
    },

    async filter(query = {}, options = {}) {
      const limit = options.limit ?? 200;
      const offset = Number(options.cursor) || 0;
      let b = applyQuery(db().from(table).select("*"), query, idColumns);
      b = applySort(b, options.sort);
      const { data, error } = await b.range(offset, offset + limit);
      if (error) fail(error);
      return page(data ?? [], offset, limit);
    },

    async get(id) {
      if (!validId(id)) throw Object.assign(new Error(`${name} not found`), { status: 404 });
      const { data, error } = await db().from(table).select("*").eq("id", id).maybeSingle();
      if (error) fail(error);
      if (!data) throw Object.assign(new Error(`${name} not found`), { status: 404 });
      return data;
    },

    async count(query = {}) {
      const { count, error } = await applyQuery(db().from(table).select("id", { count: "exact", head: true }), query, idColumns);
      if (error) fail(error);
      return count ?? 0;
    },

    async create(record) {
      const row = cleanRecord(record);
      if (actor && table !== "profiles") {
        row.created_by_id ??= actor.id;
        row.created_by ??= actor.email;
      }
      const { data, error } = await db().from(table).insert(row).select("*").single();
      if (error) fail(error);
      return data;
    },

    async update(id, patch) {
      if (!validId(id)) throw Object.assign(new Error(`${name} not found`), { status: 404 });
      const { data, error } = await db().from(table).update(cleanRecord(patch)).eq("id", id).select("*").maybeSingle();
      if (error) fail(error);
      if (!data) throw Object.assign(new Error(`${name} not found`), { status: 404 });
      return data;
    },

    async delete(id) {
      if (!validId(id)) return { deleted: false };
      const { error } = await db().from(table).delete().eq("id", id);
      if (error) fail(error);
      return { deleted: true };
    },

    async updateMany(query, update) {
      const patch = cleanRecord(update?.$set ?? update);
      const { error, count } = await applyQuery(db().from(table).update(patch, { count: "exact" }), query, idColumns);
      if (error) fail(error);
      return { updated: count ?? 0 };
    },

    async deleteMany(query) {
      if (!query || !Object.keys(query).length) throw new Error("deleteMany needs a filter");
      const { error, count } = await applyQuery(db().from(table).delete({ count: "exact" }), query, idColumns);
      if (error) fail(error);
      return { deleted: count ?? 0 };
    },

    // Counts grouped by one column, or by month of a date column.
    async aggregate({ groupBy, dateBucket } = {}) {
      if (dateBucket) {
        const { data, error } = await db().rpc("count_by_month", { p_table: table, p_column: dateBucket.field });
        if (error) fail(error);
        return { rows: (data ?? []).map((row) => ({ date: row.key, count: Number(row.count) })) };
      }
      const { data, error } = await db().rpc("count_by", { p_table: table, p_column: groupBy });
      if (error) fail(error);
      return { rows: (data ?? []).map((row) => ({ [groupBy]: row.key, count: Number(row.count) })) };
    },
  };
}

// The data layer for one request. `actor` (the signed-in user, if any) is stamped
// on new records as created_by_id / created_by.
export function createDb(actor = null) {
  const entities = {};
  for (const [name, table] of Object.entries(TABLES)) entities[name] = entity(name, table, actor);
  return { entities };
}
