// The shipment lifecycle. `step` is the position on the customer progress bar;
// exception statuses have no step and are shown as alerts instead.

export const SHIPMENT_STATUSES = [
  { value: "created", step: 1, en: "Shipment created", ar: "تم إنشاء الشحنة" },
  { value: "awaiting_collection", step: 2, en: "Awaiting collection", ar: "في انتظار الاستلام" },
  { value: "collected", step: 3, en: "Collected", ar: "تم الاستلام" },
  { value: "at_origin_facility", step: 4, en: "Received at origin facility", ar: "وصلت إلى منشأة المغادرة" },
  { value: "processing", step: 5, en: "Processing", ar: "قيد المعالجة" },
  { value: "dispatched", step: 6, en: "Dispatched", ar: "تم الإرسال" },
  { value: "in_transit", step: 7, en: "In transit", ar: "في الطريق" },
  {
    value: "arrived_destination_country",
    step: 8,
    en: "Arrived in destination country",
    ar: "وصلت إلى بلد الوجهة",
  },
  { value: "customs_clearance", step: 9, en: "Customs clearance", ar: "التخليص الجمركي" },
  {
    value: "at_destination_facility",
    step: 10,
    en: "Received at destination facility",
    ar: "وصلت إلى منشأة الوجهة",
  },
  { value: "out_for_delivery", step: 11, en: "Out for delivery", ar: "خرجت للتسليم" },
  { value: "delivered", step: 12, en: "Delivered", ar: "تم التسليم" },
];

export const EXCEPTION_STATUSES = [
  { value: "delivery_failed", step: 0, en: "Delivery failed", ar: "تعذّر التسليم" },
  { value: "on_hold", step: 0, en: "On hold", ar: "معلّقة" },
  { value: "customs_issue", step: 0, en: "Customs issue", ar: "مشكلة جمركية" },
  { value: "returned", step: 0, en: "Returned", ar: "مُعادة" },
  { value: "cancelled", step: 0, en: "Cancelled", ar: "ملغاة" },
];

export const ALL_STATUSES = [...SHIPMENT_STATUSES, ...EXCEPTION_STATUSES];

export const TOTAL_STEPS = 12;

export function findStatus(value) {
  return ALL_STATUSES.find((status) => status.value === value) ?? null;
}

export function statusLabel(value, lang = "en") {
  const status = findStatus(value);
  if (!status) return value;
  return lang === "ar" ? status.ar : status.en;
}

export function statusStep(value) {
  return findStatus(value)?.step ?? 0;
}

// Visual tone per status, mapped to literal classes in StatusBadge.
export function statusTone(value) {
  if (value === "delivered") return "success";
  if (value === "cancelled" || value === "returned" || value === "delivery_failed") return "danger";
  if (value === "on_hold" || value === "customs_issue") return "warning";
  if (value === "created" || value === "awaiting_collection") return "neutral";
  return "progress";
}

export function isException(value) {
  return EXCEPTION_STATUSES.some((status) => status.value === value);
}

export function isClosed(value) {
  return ["delivered", "cancelled", "returned"].includes(value);
}