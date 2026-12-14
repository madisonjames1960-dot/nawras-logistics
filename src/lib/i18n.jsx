import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { dashAr, dashEn } from "@/lib/i18n-dash";

export const LANGS = [
  { code: "en", short: "EN", label: "English", dir: "ltr" },
  { code: "ar", short: "ع", label: "العربية", dir: "rtl" },
];

const STORAGE_KEY = "nilebridge-lang";

const en = {
  common: {
    track: "Track shipment",
    login: "Customer login",
    dashboard: "My dashboard",
    menu: "Menu",
    close: "Close",
    language: "Language",
    all: "All",
    search: "Search",
    cancel: "Cancel",
    save: "Save",
    back: "Back",
    loading: "Loading…",
    none: "—",
    viewAll: "View all",
    demo: "Sample",
    required: "This field is required",
    optional: "Optional",
    signOut: "Sign out",
    submit: "Send",
    sending: "Sending…",
    saved: "Saved",
    error: "Something went wrong. Please try again.",
  },
  nav: {
    home: "Home",
    about: "About",
    services: "Services",
    domestic: "Domestic delivery",
    international: "International shipping",
    contact: "Contact",
  },
  hero: {
    badge: "Egypt · Domestic & international logistics",
    title: "Moving your world, one delivery at a time.",
    sub: "From local deliveries across Egypt to international shipping, we help your packages reach their destination safely and reliably.",
    trackPlaceholder: "Enter your tracking number",
    trackCta: "Track shipment",
    hint: "No account needed. Your tracking number is on your booking confirmation.",
    fact1: "Domestic network across Egypt",
    fact2: "Air & sea freight",
    fact3: "Business logistics & fulfilment",
  },
  services: {
    eyebrow: "What we do",
    title: "Logistics that keeps moving.",
    intro:
      "Five connected services, one operating team. We handle the collection, the paperwork and the last mile, so you can focus on everything else.",
    cta: "Explore services",
    domestic: {
      title: "Domestic delivery",
      desc: "Door-to-door delivery across Egypt's governorates, with same-day options in Greater Cairo.",
    },
    international: {
      title: "International shipping",
      desc: "Air and sea freight with export documentation and customs clearance handled for you.",
    },
    express: {
      title: "Express delivery",
      desc: "Priority handling for time-critical shipments, with next-day options where available.",
    },
    business: {
      title: "Business logistics",
      desc: "Scheduled collections, consolidated invoicing and a named account contact for companies.",
    },
    warehousing: {
      title: "Warehousing & fulfilment",
      desc: "Storage, pick-and-pack and distribution from our facilities, connected to your shipments.",
    },
  },
  process: {
    eyebrow: "How it works",
    title: "Six steps from door to door.",
    intro: "Every shipment follows the same recorded path, and every step is visible to you.",
    step1: { title: "Book a shipment", desc: "Send the shipment details or request a collection from your address." },
    step2: { title: "Package collection", desc: "Our team collects the parcel and registers it in the system." },
    step3: { title: "Processing & sorting", desc: "The parcel is checked, weighed and sorted at the origin facility." },
    step4: { title: "Transportation", desc: "It moves by air, sea or road through our freight network." },
    step5: { title: "Arrival at destination", desc: "It reaches the destination facility and is prepared for delivery." },
    step6: { title: "Successful delivery", desc: "The recipient receives it and delivery confirmation is recorded." },
  },
  intl: {
    eyebrow: "International shipping",
    title: "Cargo that crosses borders, without the guesswork.",
    intro:
      "We move freight by air and sea through Egypt's main gateways, with export and import documentation prepared before your cargo moves.",
    panelTitle: "What we handle",
    panelText:
      "Air freight, sea freight and customs clearance, coordinated by one team with a single point of contact for your shipment.",
    note: "Routes and destinations are confirmed per shipment when you book.",
    cap1: "Air freight",
    cap2: "Sea freight",
    cap3: "Customs clearance support",
    cap4: "Import & export documentation",
    cap5: "Airport-to-door delivery",
    cap6: "Cargo consolidation",
  },
  domestic: {
    eyebrow: "Across Egypt",
    title: "A network that reaches the whole country.",
    intro:
      "From Alexandria to Aswan, shipments move between our hubs and are delivered door to door by our last-mile team.",
    hub: "Main hub",
    note: "Service availability is confirmed at booking.",
    mapCaption: "Coverage map",
  },
  business: {
    eyebrow: "For business",
    title: "Logistics built around your operation.",
    intro:
      "For companies shipping regularly, we set up a schedule, a rate structure and a named contact, so shipping stops being a daily task.",
    cta: "Talk to our team",
    secondary: "See business services",
    point1: "Scheduled daily or weekly collections",
    point2: "One consolidated monthly invoice",
    point3: "A named account contact",
    point4: "Warehousing and fulfilment support",
  },
  track: {
    eyebrow: "Shipment tracking",
    title: "Where is your shipment?",
    intro: "Enter the tracking number from your booking confirmation to see every recorded movement.",
    emptyTitle: "No shipment found",
    empty: "We could not find a shipment with that number. Check the number and try again, or contact our team.",
    origin: "Origin",
    destination: "Destination",
    lastLocation: "Last confirmed location",
    lastUpdate: "Last update",
    eta: "Estimated delivery",
    deliveredOn: "Delivered on",
    history: "Shipment history",
    noEvents: "No movements have been recorded yet.",
    manualNote: "Locations are recorded by our operations team at each checkpoint. This is not live GPS tracking.",
    status: "Status",
    trackingNumber: "Tracking number",
    service: "Service",
    weight: "Weight",
    pieces: "Pieces",
    contents: "Contents",
    mapTitle: "Confirmed locations",
    helpTitle: "Need help with this shipment?",
    helpText: "Send us the tracking number and our team will look into it.",
    helpCta: "Contact support",
    loading: "Looking up your shipment…",
    demoNote: "Demonstration record",
    progress: { created: "Created", transit: "In transit", delivery: "Out for delivery", done: "Delivered" },
  },
  about: {
    eyebrow: "About us",
    title: "An Egyptian logistics company built for international work.",
    intro:
      "We combine a domestic delivery network across Egypt with international freight forwarding by air and sea, so one team can handle a shipment from a Cairo workshop to a customer overseas.",
    missionTitle: "Why we exist",
    missionText:
      "Shipping across borders is usually split between forwarders, customs brokers and local couriers. We keep it in one place: one booking, one tracking number and one team accountable from collection to delivery.",
    valuesTitle: "How we work",
    value1: {
      title: "Recorded, not estimated",
      desc: "Every movement is logged by a named employee at a real checkpoint, with a timestamp you can see.",
    },
    value2: {
      title: "One point of contact",
      desc: "The team handling your shipment answers your questions directly, in Arabic or English.",
    },
    value3: {
      title: "Compliance first",
      desc: "Customs documentation is prepared before cargo moves, not after it has been held.",
    },
    value4: {
      title: "Local knowledge",
      desc: "Egyptian clearance and delivery handled by people who work in it every day.",
    },
    networkTitle: "Where we operate",
    networkText:
      "Our domestic network covers governorates across Egypt through a hub-and-spoke model, with international freight moving through Egypt's main air and sea gateways.",
    ctaTitle: "Talk to a person, not a form",
    ctaText: "Tell us what you ship and where it goes. We will tell you what it takes.",
    cta: "Contact our team",
  },
  servicesPage: {
    eyebrow: "Services",
    title: "What we move, and how.",
    intro:
      "Five services built on one operating system: the same team, the same tracking and the same accountability, whether a parcel crosses Cairo or the Mediterranean.",
    included: "What is included",
    cta: "Request a quote",
    bullets: {
      domestic: [
        "Door-to-door pickup and delivery",
        "Same-day options in Greater Cairo",
        "Proof of delivery on every shipment",
      ],
      international: [
        "Air and sea freight options",
        "Export and import documentation",
        "Customs clearance coordination",
      ],
      express: [
        "Priority handling at every checkpoint",
        "Next-day options where available",
        "Dedicated monitoring until delivery",
      ],
      business: ["Scheduled daily or weekly collections", "Consolidated monthly invoicing", "A named account contact"],
      warehousing: ["Short and long-term storage", "Pick, pack and dispatch", "Stock handling linked to your shipments"],
    },
  },
  domesticPage: {
    eyebrow: "Domestic delivery",
    title: "Across every governorate we serve.",
    intro:
      "Shipments move through our hubs in Cairo, Giza and Alexandria, then out to governorates across the country with our last-mile team.",
    coverageTitle: "Coverage",
    hubsTitle: "Our hubs",
    howTitle: "How domestic delivery works",
    ctaTitle: "Sending something today?",
    ctaText: "Book a collection and we will confirm the pickup window with you.",
    cta: "Book a collection",
  },
  intlPage: {
    eyebrow: "International shipping",
    title: "Freight that leaves Egypt on schedule.",
    intro:
      "Air and sea freight through Egypt's main gateways, with the export documentation and clearance work prepared before your cargo moves.",
    airTitle: "Air freight",
    airText:
      "For time-sensitive cargo, we book space on scheduled carriers from Cairo and coordinate collection, export paperwork and delivery at destination.",
    seaTitle: "Sea freight",
    seaText:
      "For larger volumes, we arrange container and groupage shipments through Egyptian ports, with inland haulage to and from the terminal.",
    customsTitle: "Customs & documentation",
    customsText:
      "Commercial invoices, packing lists, certificates of origin and clearance submissions handled by people who do it every week.",
    processTitle: "From booking to delivery abroad",
    docNote: "Required documents depend on the destination and the goods. We confirm the list before collection.",
    ctaTitle: "Shipping internationally?",
    ctaText: "Send us the route and the cargo details and we will come back with options and timing.",
    cta: "Request a quote",
  },
  contact: {
    eyebrow: "Contact",
    title: "Talk to our team.",
    intro:
      "A question about a shipment, a quote for regular business, or a claim: send it here and the right person will answer.",
    formTitle: "Send a message",
    name: "Full name",
    email: "Email address",
    phone: "Phone number",
    subject: "Subject",
    message: "Message",
    type: "What is this about?",
    types: { general: "General enquiry", quote: "Quote request", shipment: "Shipment question", claim: "Claim" },
    submit: "Send message",
    successTitle: "Message received",
    successText: "Our team will reply to the email you provided.",
    another: "Send another message",
    infoTitle: "Direct contact",
    responseTime: "We reply within one working day.",
    error: "Please check the highlighted fields.",
  },
  footer: {
    about:
      "Domestic delivery across Egypt and international freight by air and sea. One team, one tracking number, from collection to delivery.",
    company: "Company",
    servicesTitle: "Services",
    contact: "Contact",
    hours: "Working hours",
    rights: "All rights reserved.",
    note: "Company details shown here are placeholders until final information is supplied.",
    track: "Track a shipment",
    login: "Customer login",
  },
};

const ar = {
  common: {
    track: "تتبع الشحنة",
    login: "دخول العملاء",
    dashboard: "لوحتي",
    menu: "القائمة",
    close: "إغلاق",
    language: "اللغة",
    all: "الكل",
    search: "بحث",
    cancel: "إلغاء",
    save: "حفظ",
    back: "رجوع",
    loading: "جارٍ التحميل…",
    none: "—",
    viewAll: "عرض الكل",
    demo: "نموذج",
    required: "هذا الحقل مطلوب",
    optional: "اختياري",
    signOut: "تسجيل الخروج",
    submit: "إرسال",
    sending: "جارٍ الإرسال…",
    saved: "تم الحفظ",
    error: "حدث خطأ. يرجى المحاولة مرة أخرى.",
  },
  nav: {
    home: "الرئيسية",
    about: "من نحن",
    services: "خدماتنا",
    domestic: "التوصيل المحلي",
    international: "الشحن الدولي",
    contact: "اتصل بنا",
  },
  hero: {
    badge: "مصر · لوجستيات محلية ودولية",
    title: "نحرّك عالمك، شحنة بعد شحنة.",
    sub: "من التوصيل داخل مصر إلى الشحن الدولي، نساعد شحناتك على الوصول بأمان وموثوقية.",
    trackPlaceholder: "أدخل رقم التتبع",
    trackCta: "تتبع الشحنة",
    hint: "لا تحتاج إلى حساب. رقم التتبع موجود في تأكيد الحجز.",
    fact1: "شبكة توصيل تغطي مصر",
    fact2: "شحن جوي وبحري",
    fact3: "لوجستيات الأعمال والتنفيذ",
  },
  services: {
    eyebrow: "ما نقوم به",
    title: "لوجستيات لا تتوقف.",
    intro:
      "خمس خدمات مترابطة وفريق تشغيل واحد. نتولى الاستلام والمستندات والتسليم النهائي، لتتفرغ أنت لما هو أهم.",
    cta: "استعرض الخدمات",
    domestic: {
      title: "التوصيل المحلي",
      desc: "توصيل من الباب إلى الباب في محافظات مصر، مع خيارات التوصيل في نفس اليوم داخل القاهرة الكبرى.",
    },
    international: {
      title: "الشحن الدولي",
      desc: "شحن جوي وبحري مع إعداد مستندات التصدير والتخليص الجمركي نيابة عنك.",
    },
    express: {
      title: "التوصيل السريع",
      desc: "معالجة ذات أولوية للشحنات العاجلة، مع خيار التوصيل في اليوم التالي حيث يتوفر.",
    },
    business: {
      title: "لوجستيات الأعمال",
      desc: "استلام مجدول وفواتير موحّدة وجهة اتصال مخصصة للشركات.",
    },
    warehousing: {
      title: "التخزين وتنفيذ الطلبات",
      desc: "تخزين وتغليف وتوزيع من منشآتنا، مرتبط بشحناتك.",
    },
  },
  process: {
    eyebrow: "كيف نعمل",
    title: "ست خطوات من الباب إلى الباب.",
    intro: "كل شحنة تمر بنفس المسار المسجّل، وكل خطوة مرئية لك.",
    step1: { title: "حجز الشحنة", desc: "أرسل تفاصيل الشحنة أو اطلب استلاماً من عنوانك." },
    step2: { title: "استلام الطرد", desc: "يستلم فريقنا الطرد ويسجّله في النظام." },
    step3: { title: "المعالجة والفرز", desc: "يُفحص الطرد ويُوزن ويُفرز في منشأة المغادرة." },
    step4: { title: "النقل", desc: "يتحرك الطرد جواً أو بحراً أو براً عبر شبكة الشحن." },
    step5: { title: "الوصول إلى الوجهة", desc: "يصل إلى منشأة الوجهة ويُجهّز للتسليم." },
    step6: { title: "التسليم بنجاح", desc: "يستلم المستلم الطرد ويُسجَّل تأكيد التسليم." },
  },
  intl: {
    eyebrow: "الشحن الدولي",
    title: "شحنات تعبر الحدود دون مفاجآت.",
    intro:
      "ننقل الشحنات جواً وبحراً عبر بوابات مصر الرئيسية، مع تجهيز مستندات الاستيراد والتصدير قبل تحرّك الشحنة.",
    panelTitle: "ما نتولاه",
    panelText: "الشحن الجوي والبحري والتخليص الجمركي، بتنسيق فريق واحد ونقطة تواصل واحدة لشحنتك.",
    note: "يتم تأكيد المسارات والوجهات لكل شحنة عند الحجز.",
    cap1: "الشحن الجوي",
    cap2: "الشحن البحري",
    cap3: "دعم التخليص الجمركي",
    cap4: "مستندات الاستيراد والتصدير",
    cap5: "التسليم من المطار إلى الباب",
    cap6: "تجميع الشحنات",
  },
  domestic: {
    eyebrow: "في جميع أنحاء مصر",
    title: "شبكة تصل إلى كل المحافظات.",
    intro:
      "من الإسكندرية إلى أسوان، تتحرك الشحنات بين مراكزنا ويتم توصيلها من الباب إلى الباب عبر فريق التوصيل الخاص بنا.",
    hub: "المركز الرئيسي",
    note: "يتم تأكيد توفر الخدمة عند الحجز.",
    mapCaption: "خريطة التغطية",
  },
  business: {
    eyebrow: "للشركات",
    title: "لوجستيات مبنية حول عملك.",
    intro:
      "للشركات التي تشحن بانتظام، نضع جدولاً وأسعاراً واضحة وجهة اتصال مخصصة، لتصبح الشحنات مهمة يومية بسيطة.",
    cta: "تواصل مع فريقنا",
    secondary: "خدمات الأعمال",
    point1: "استلام مجدول يومياً أو أسبوعياً",
    point2: "فاتورة شهرية موحّدة",
    point3: "جهة اتصال مخصصة لحسابك",
    point4: "دعم التخزين وتنفيذ الطلبات",
  },
  track: {
    eyebrow: "تتبع الشحنة",
    title: "أين شحنتك الآن؟",
    intro: "أدخل رقم التتبع من تأكيد الحجز لعرض كل حركة مسجّلة على شحنتك.",
    emptyTitle: "لم نجد الشحنة",
    empty: "لا توجد شحنة بهذا الرقم. تحقق من الرقم وحاول مرة أخرى، أو تواصل مع فريقنا.",
    origin: "المصدر",
    destination: "الوجهة",
    lastLocation: "آخر موقع مؤكد",
    lastUpdate: "آخر تحديث",
    eta: "التسليم المتوقع",
    deliveredOn: "تم التسليم في",
    history: "سجل الشحنة",
    noEvents: "لم تُسجَّل أي حركة بعد.",
    manualNote: "يُسجّل فريق التشغيل الموقع عند كل نقطة تحقق. هذا ليس تتبعاً مباشراً بالـ GPS.",
    status: "الحالة",
    trackingNumber: "رقم التتبع",
    service: "الخدمة",
    weight: "الوزن",
    pieces: "عدد الطرود",
    contents: "المحتويات",
    mapTitle: "المواقع المؤكدة",
    helpTitle: "تحتاج مساعدة بشأن هذه الشحنة؟",
    helpText: "أرسل لنا رقم التتبع وسيتابع فريقنا الأمر.",
    helpCta: "تواصل مع الدعم",
    loading: "جارٍ البحث عن شحنتك…",
    demoNote: "سجل تجريبي",
    progress: { created: "تم الإنشاء", transit: "في الطريق", delivery: "خرجت للتسليم", done: "تم التسليم" },
  },
  about: {
    eyebrow: "من نحن",
    title: "شركة لوجستيات مصرية مبنية للعمل الدولي.",
    intro:
      "نجمع بين شبكة توصيل محلية تغطي مصر وشحن دولي جوي وبحري، ليتولى فريق واحد شحنة كاملة من ورشة في القاهرة إلى عميل في الخارج.",
    missionTitle: "لماذا نعمل",
    missionText:
      "الشحن عبر الحدود عادةً موزّع بين وكيل شحن ومخلّص جمركي ومندوب محلي. نحن نجمعها في مكان واحد: حجز واحد ورقم تتبع واحد وفريق واحد مسؤول من الاستلام حتى التسليم.",
    valuesTitle: "كيف نعمل",
    value1: {
      title: "مسجّل لا مقدَّر",
      desc: "كل حركة يسجّلها موظف معروف في نقطة تحقق حقيقية، بتوقيت تستطيع رؤيته.",
    },
    value2: { title: "نقطة تواصل واحدة", desc: "الفريق المسؤول عن شحنتك يجيب على أسئلتك مباشرة، بالعربية أو الإنجليزية." },
    value3: { title: "الالتزام أولاً", desc: "نجهّز مستندات التخليص قبل تحرّك الشحنة، لا بعد احتجازها." },
    value4: { title: "معرفة محلية", desc: "التخليص والتوصيل في مصر يتولاه فريق يعمل فيه يومياً." },
    networkTitle: "أين نعمل",
    networkText:
      "تغطي شبكتنا المحلية محافظات مصر عبر نموذج المراكز والفروع، بينما يمر الشحن الدولي عبر بوابات مصر الجوية والبحرية الرئيسية.",
    ctaTitle: "تحدّث إلى شخص، لا إلى نموذج",
    ctaText: "أخبرنا بما تشحنه وإلى أين. وسنخبرك بما يتطلبه الأمر.",
    cta: "تواصل مع فريقنا",
  },
  servicesPage: {
    eyebrow: "الخدمات",
    title: "ماذا ننقل، وكيف.",
    intro:
      "خمس خدمات مبنية على نظام تشغيل واحد: نفس الفريق ونفس التتبع ونفس المسؤولية، سواء عبرت الشحنة القاهرة أو البحر المتوسط.",
    included: "ما تشمله الخدمة",
    cta: "اطلب عرض سعر",
    bullets: {
      domestic: ["استلام وتسليم من الباب إلى الباب", "خيارات التوصيل في نفس اليوم داخل القاهرة الكبرى", "إثبات تسليم لكل شحنة"],
      international: ["خيارات الشحن الجوي والبحري", "مستندات الاستيراد والتصدير", "تنسيق التخليص الجمركي"],
      express: ["معالجة ذات أولوية في كل نقطة تحقق", "خيارات التوصيل في اليوم التالي حيث تتوفر", "متابعة مخصصة حتى التسليم"],
      business: ["استلام مجدول يومياً أو أسبوعياً", "فاتورة شهرية موحّدة", "جهة اتصال مخصصة لحسابك"],
      warehousing: ["تخزين قصير وطويل الأجل", "تغليف وتجهيز وإرسال", "إدارة المخزون مرتبطة بشحناتك"],
    },
  },
  domesticPage: {
    eyebrow: "التوصيل المحلي",
    title: "في كل محافظة نخدمها.",
    intro:
      "تتحرك الشحنات عبر مراكزنا في القاهرة والجيزة والإسكندرية، ثم إلى المحافظات عبر فريق التوصيل النهائي.",
    coverageTitle: "التغطية",
    hubsTitle: "مراكزنا",
    howTitle: "كيف يعمل التوصيل المحلي",
    ctaTitle: "ترسل شيئاً اليوم؟",
    ctaText: "احجز استلاماً وسنؤكد لك الموعد مع فريقنا.",
    cta: "احجز استلاماً",
  },
  intlPage: {
    eyebrow: "الشحن الدولي",
    title: "شحنات تغادر مصر في موعدها.",
    intro: "شحن جوي وبحري عبر بوابات مصر الرئيسية، مع تجهيز مستندات التصدير والتخليص قبل تحرّك الشحنة.",
    airTitle: "الشحن الجوي",
    airText:
      "للشحنات العاجلة، نحجز مساحة على شركات طيران مجدولة من القاهرة وننسّق الاستلام ومستندات التصدير والتسليم في الوجهة.",
    seaTitle: "الشحن البحري",
    seaText: "للأحجام الكبيرة، نرتّب شحنات الحاويات والشحن المجمّع عبر الموانئ المصرية، مع النقل الداخلي من وإلى المحطة.",
    customsTitle: "التخليص والمستندات",
    customsText: "الفواتير التجارية وقوائم التعبئة وشهادات المنشأ ومستندات التخليص يتولاها فريق يقوم بها أسبوعياً.",
    processTitle: "من الحجز إلى التسليم في الخارج",
    docNote: "تختلف المستندات المطلوبة حسب الوجهة والسلعة. نؤكد القائمة قبل الاستلام.",
    ctaTitle: "تشحن دولياً؟",
    ctaText: "أرسل لنا المسار وتفاصيل الشحنة وسنعود إليك بالخيارات والمواعيد.",
    cta: "اطلب عرض سعر",
  },
  contact: {
    eyebrow: "اتصل بنا",
    title: "تحدّث مع فريقنا.",
    intro: "سؤال عن شحنة، أو عرض سعر لعمل منتظم، أو مطالبة: أرسلها هنا وسيجيبك الشخص المناسب.",
    formTitle: "أرسل رسالة",
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    phone: "رقم الهاتف",
    subject: "الموضوع",
    message: "الرسالة",
    type: "ما موضوع رسالتك؟",
    types: { general: "استفسار عام", quote: "طلب عرض سعر", shipment: "استفسار عن شحنة", claim: "مطالبة" },
    submit: "إرسال الرسالة",
    successTitle: "تم استلام رسالتك",
    successText: "سيرد فريقنا على البريد الإلكتروني الذي أدخلته.",
    another: "إرسال رسالة أخرى",
    infoTitle: "تواصل مباشر",
    responseTime: "نرد خلال يوم عمل واحد.",
    error: "يرجى مراجعة الحقول المطلوبة.",
  },
  footer: {
    about:
      "توصيل محلي في جميع أنحاء مصر وشحن دولي جوي وبحري. فريق واحد ورقم تتبع واحد من الاستلام حتى التسليم.",
    company: "الشركة",
    servicesTitle: "الخدمات",
    contact: "التواصل",
    hours: "ساعات العمل",
    rights: "جميع الحقوق محفوظة.",
    note: "بيانات الشركة المعروضة هنا مؤقتة إلى حين تزويدنا بالمعلومات النهائية.",
    track: "تتبع شحنة",
    login: "دخول العملاء",
  },
};

const dictionary = { en: { ...en, dash: dashEn }, ar: { ...ar, dash: dashAr } };

function resolve(source, path) {
  return path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), source);
}

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState("en");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "ar" || stored === "en") setLang(stored);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    window.localStorage.setItem(STORAGE_KEY, lang);
  }, [lang]);

  const t = useCallback(
    (key, vars) => {
      let value = resolve(dictionary[lang], key) ?? resolve(dictionary.en, key) ?? key;
      if (typeof value === "string" && vars) {
        Object.entries(vars).forEach(([name, replacement]) => {
          value = value.split(`{${name}}`).join(String(replacement));
        });
      }
      return value;
    },
    [lang],
  );

  const tr = useCallback((value) => (value && typeof value === "object" ? value[lang] ?? value.en : value), [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      dir: lang === "ar" ? "rtl" : "ltr",
      isRtl: lang === "ar",
      t,
      tr,
    }),
    [lang, t, tr],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  const context = useContext(LanguageContext);
  if (!context) {
    return { lang: "en", setLang: () => {}, dir: "ltr", isRtl: false, t: (key) => key, tr: (v) => v };
  }
  return context;
}