// All brand, photography and marketing content lives here so it can be replaced
// without touching layout code. Image URLs are Unsplash photos and can be swapped
// for the company's own photography at any time.

export const brand = {
  name: "Nilebridge",
  wordmark: "NILEBRIDGE",
  suffix: "Logistics",
  trackingPrefix: "NB",
};

const photo = (id, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const images = {
  // Cargo aircraft at an international airport
  hero: photo("photo-1775449053619-89b5265f611a", 2400),
  // Ground crew beside a wide-body aircraft
  groundOps: photo("photo-1583911026662-95161686d9a6", 1600),
  // Airliner at the airport
  terminal: photo("photo-1566700389871-12c2d7ae5353", 1600),
  // Aircraft on the runway
  runway: photo("photo-1713846047266-12aa96cbbb6c", 1600),
  // Freight yard with containers
  containers: photo("photo-1779419226072-3c21c89a8d9d", 1600),
  // Containers at a warehouse loading dock
  loadingDock: photo("photo-1789104904050-a49225e795b4", 1600),
  // Warehouse interior with forklift
  warehouse: photo("photo-1714627798569-b3e36d409c4b", 1600),
  // Pallets stacked in a warehouse
  pallets: photo("photo-1774873396087-a8fcd266e20a", 1600),
  // Forklift loading a truck
  freightTruck: photo("photo-1763752194641-3c5638aec65e", 1600),
  // Delivery vans
  vans: photo("photo-1587813369290-091c9d432daf", 1600),
  // Loading a delivery van
  vanLoading: photo("photo-1620455800201-7f00aeef12ed", 1600),
  // Delivery truck on the road
  truckRoad: photo("photo-1770246783100-68418cb7493c", 1600),
  // Cargo plane on the apron
  cargoPlane: photo("photo-1571086291540-b137111fa1c7", 1600),
};

export const navItems = [
  { to: "/", key: "nav.home" },
  { to: "/about", key: "nav.about" },
  { to: "/services", key: "nav.services" },
  { to: "/domestic", key: "nav.domestic" },
  { to: "/international", key: "nav.international" },
  { to: "/contact", key: "nav.contact" },
];

export const services = [
  { id: "domestic", key: "services.domestic", to: "/domestic", image: images.vans },
  { id: "international", key: "services.international", to: "/international", image: images.cargoPlane },
  { id: "express", key: "services.express", to: "/services", image: images.vanLoading },
  { id: "business", key: "services.business", to: "/services", image: images.pallets },
  { id: "warehousing", key: "services.warehousing", to: "/services", image: images.warehouse },
];

export const processSteps = ["step1", "step2", "step3", "step4", "step5", "step6"];

export const capabilities = ["cap1", "cap2", "cap3", "cap4", "cap5", "cap6"];

export const businessPoints = ["point1", "point2", "point3", "point4"];

export const egyptCities = [
  { name: { en: "Cairo", ar: "القاهرة" }, lat: 30.0444, lng: 31.2357, hub: true },
  { name: { en: "Giza", ar: "الجيزة" }, lat: 30.0131, lng: 31.2089, hub: true },
  { name: { en: "Alexandria", ar: "الإسكندرية" }, lat: 31.2001, lng: 29.9187, hub: true },
  { name: { en: "Port Said", ar: "بورسعيد" }, lat: 31.2653, lng: 32.3019 },
  { name: { en: "Suez", ar: "السويس" }, lat: 29.9668, lng: 32.5498 },
  { name: { en: "Ismailia", ar: "الإسماعيلية" }, lat: 30.5965, lng: 32.2715 },
  { name: { en: "Mansoura", ar: "المنصورة" }, lat: 31.0409, lng: 31.3785 },
  { name: { en: "Tanta", ar: "طنطا" }, lat: 30.7865, lng: 31.0004 },
  { name: { en: "Zagazig", ar: "الزقازيق" }, lat: 30.5877, lng: 31.502 },
  { name: { en: "Damanhur", ar: "دمنهور" }, lat: 31.0341, lng: 30.4682 },
  { name: { en: "Damietta", ar: "دمياط" }, lat: 31.4165, lng: 31.8133 },
  { name: { en: "Kafr El Sheikh", ar: "كفر الشيخ" }, lat: 31.1107, lng: 30.9388 },
  { name: { en: "Fayoum", ar: "الفيوم" }, lat: 29.3084, lng: 30.8428 },
  { name: { en: "Beni Suef", ar: "بني سويف" }, lat: 29.0661, lng: 31.0994 },
  { name: { en: "Minya", ar: "المنيا" }, lat: 28.1099, lng: 30.7503 },
  { name: { en: "Asyut", ar: "أسيوط" }, lat: 27.1809, lng: 31.1837 },
  { name: { en: "Sohag", ar: "سوهاج" }, lat: 26.5591, lng: 31.6957 },
  { name: { en: "Luxor", ar: "الأقصر" }, lat: 25.6872, lng: 32.6396 },
  { name: { en: "Aswan", ar: "أسوان" }, lat: 24.0889, lng: 32.8998 },
  { name: { en: "Hurghada", ar: "الغردقة" }, lat: 27.2579, lng: 33.8116 },
  { name: { en: "Sharm El Sheikh", ar: "شرم الشيخ" }, lat: 27.9158, lng: 34.3299 },
  { name: { en: "Arish", ar: "العريش" }, lat: 31.1316, lng: 33.7983 },
];

// Defaults used until the company fills in real details from the operations settings.
export const defaultSettings = {
  company_name: "Nilebridge Logistics",
  support_email: "hello@nilebridge.co",
  support_phone: "+20 100 000 0000",
  whatsapp: "",
  address: { en: "Cairo, Egypt", ar: "القاهرة، مصر" },
  hours: { en: "Sunday – Thursday, 9:00 – 18:00", ar: "الأحد – الخميس، ٩:٠٠ – ١٨:٠٠" },
  tracking_prefix: "NB",
  default_currency: "EGP",
  social: { linkedin: "", facebook: "", instagram: "" },
};

export const currencies = ["EGP", "USD", "EUR", "GBP", "AED", "SAR"];

export const shippingMethods = [
  { value: "air_freight", en: "Air freight", ar: "شحن جوي" },
  { value: "sea_freight", en: "Sea freight", ar: "شحن بحري" },
  { value: "road_freight", en: "Road freight", ar: "شحن بري" },
  { value: "express_courier", en: "Express courier", ar: "بريد سريع" },
];

export const serviceTypes = [
  { value: "domestic", en: "Domestic", ar: "محلي" },
  { value: "international", en: "International", ar: "دولي" },
  { value: "express", en: "Express", ar: "سريع" },
  { value: "business", en: "Business", ar: "أعمال" },
];