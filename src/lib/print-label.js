import QRCode from "qrcode";

const esc = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function trackingUrl(trackingNumber) {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}/track?number=${encodeURIComponent(trackingNumber)}`;
}

// Opens a print-ready shipping label (tracking number, QR code to the public
// tracking page, sender and recipient) in a new window and starts printing.
export async function printShipmentLabel({ shipment, companyName, supportPhone, labels }) {
  const url = trackingUrl(shipment.tracking_number);
  const win = window.open("", "_blank", "width=520,height=760");
  if (!win) throw new Error("popup-blocked");
  const qr = await QRCode.toDataURL(url, { margin: 1, width: 360, errorCorrectionLevel: "M" });
  const L = labels;
  const route = [shipment.origin_city, shipment.destination_city].filter(Boolean).join(" → ");
  const row = (label, value) =>
    value ? `<div class="row"><span>${esc(label)}</span><b>${esc(value)}</b></div>` : "";

  win.document.write(`<!doctype html><html><head><meta charset="utf-8">
<title>${esc(shipment.tracking_number)}</title>
<style>
  @page { size: 100mm 150mm; margin: 4mm; }
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; margin: 0; color: #111; }
  .label { width: 92mm; margin: 0 auto; border: 2px solid #111; padding: 4mm; }
  .head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #111; padding-bottom: 2mm; }
  .head h1 { font-size: 15px; margin: 0; letter-spacing: .04em; text-transform: uppercase; }
  .head small { font-size: 9px; }
  .code { text-align: center; padding: 3mm 0 1mm; }
  .code .num { font-family: "Courier New", monospace; font-size: 24px; font-weight: 800; letter-spacing: .06em; }
  .code img { width: 44mm; height: 44mm; display: block; margin: 2mm auto; }
  .code .url { font-size: 8px; word-break: break-all; }
  .box { border-top: 1px solid #111; padding: 2mm 0; font-size: 10px; }
  .box h2 { font-size: 8.5px; text-transform: uppercase; letter-spacing: .08em; margin: 0 0 1mm; }
  .box p { margin: 0; line-height: 1.35; }
  .row { display: flex; justify-content: space-between; gap: 4mm; font-size: 10px; padding: .6mm 0; }
  .row span { color: #444; }
  .noprint { text-align: center; margin: 12px; }
  .noprint button { font-size: 14px; padding: 8px 18px; cursor: pointer; }
  @media print { .noprint { display: none; } }
</style></head><body>
<div class="label">
  <div class="head"><h1>${esc(companyName)}</h1><small>${esc(supportPhone || "")}</small></div>
  <div class="code">
    <div class="num">${esc(shipment.tracking_number)}</div>
    <img src="${qr}" alt="QR">
    <div class="url">${esc(L.scan)}<br>${esc(url)}</div>
  </div>
  <div class="box"><h2>${esc(L.to)}</h2><p><b>${esc(shipment.recipient_name)}</b>${shipment.recipient_company ? `<br>${esc(shipment.recipient_company)}` : ""}<br>${esc(shipment.recipient_address || "")}<br>${esc([shipment.destination_city, shipment.destination_country].filter(Boolean).join(", "))}${shipment.recipient_phone ? `<br>${esc(shipment.recipient_phone)}` : ""}</p></div>
  <div class="box"><h2>${esc(L.from)}</h2><p><b>${esc(shipment.sender_name)}</b>${shipment.sender_company ? `<br>${esc(shipment.sender_company)}` : ""}<br>${esc([shipment.origin_city, shipment.origin_country].filter(Boolean).join(", "))}</p></div>
  <div class="box">
    ${row(L.route, route)}
    ${row(L.service, L.serviceValue)}
    ${row(L.pieces, shipment.package_count)}
    ${row(L.weight, shipment.weight_kg ? `${shipment.weight_kg} kg` : "")}
    ${row(L.date, new Date(shipment.created_date || Date.now()).toLocaleDateString())}
  </div>
</div>
<div class="noprint"><button onclick="window.print()">${esc(L.print)}</button></div>
<script>window.onload = function () { setTimeout(function () { window.print(); }, 200); };</script>
</body></html>`);
  win.document.close();
}
