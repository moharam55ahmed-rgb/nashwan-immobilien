export interface Property {
  id: string;
  slug: string;
  title: string;
  category: "House" | "Apartment" | "Land & Plots" | "Commercial";
  type: "Buy" | "Rent";
  price: string;
  priceLabel: string;
  facts: string;
  location: string;
  image: string;
  gallery: string[];
  badges: string[];
  isVerified?: boolean;
  specs: {
    propertyType: string;
    price: string;
    livingArea: string;
    rooms: string;
    bedrooms: string;
    bathrooms: string;
    plotArea: string;
    yearBuilt: string;
    energyCertificate: string;
  };
  description: {
    intro: string;
    body1: string;
    body2: string;
  };
  features: string[];
  custom_fields?:
    | Record<string, any>
    | Array<{
        key?: string;
        label?: string;
        label_de?: string;
        label_ar?: string;
        value?: any;
        value_de?: any;
        value_ar?: any;
      }>
    | null;
  de?: {
    title?: string;
    category?: string;
    price?: string;
    priceLabel?: string;
    facts?: string;
    location?: string;
    description?: string;
    features?: string[];
  };
  ar?: {
    title?: string;
    category?: string;
    price?: string;
    priceLabel?: string;
    facts?: string;
    location?: string;
    description?: string;
    features?: string[];
  };
}

export const ALL_PROPERTIES: Property[] = [
  {
    id: "1",
    slug: "detached-house",
    title: "Detached House (Sample)",
    category: "House",
    type: "Buy",
    price: "€ 890,000",
    priceLabel: "Purchase price",
    facts: "240 m²   |   5 Rooms   |   House",
    location: "Hockenheim, Rhein-Neckar-Kreis",
    image: "/images/featured-house.png",
    gallery: [
      "/images/featured-house.png",
      "/images/about-office.png",
      "/images/featured-townhouse.png",
      "/images/featured-apartment.png",
      "/images/cta-consultation.png",
    ],
    badges: ["For Sale"],
    isVerified: true,
    specs: {
      propertyType: "House",
      price: "€ 890,000",
      livingArea: "240 m²",
      rooms: "5",
      bedrooms: "4",
      bathrooms: "2",
      plotArea: "620 m²",
      yearBuilt: "2018",
      energyCertificate: "B (64 kWh/m²a)",
    },
    description: {
      intro: "A spacious detached family house in a quiet residential neighborhood of Hockenheim, offering bright living areas, a private garden, and modern interior fittings.",
      body1: "This well-maintained detached residence features an expansive open-plan living and dining area with direct access to a south-facing terrace and landscaped garden. Built to high energy standards, the property includes triple-glazed windows, underfloor heating, and high-quality parquet flooring throughout.",
      body2: "The upper floor comprises a generous master suite with an en-suite bathroom, three additional bedrooms suitable for family or home office use, and a secondary bathroom. A full basement provides extensive storage space and utility connections.",
    },
    features: [
      "Balcony",
      "Terrace",
      "Garage",
      "Parking space",
      "Cellar",
      "Fitted kitchen",
      "Floor heating",
      "Garden",
    ],
    ar: {
      title: "منزل عائلي مستقل (نموذج)",
      category: "منزل",
      price: "€ 890,000",
      priceLabel: "سعر الشراء",
      facts: "240 م²  |  5 غرف  |  منزل",
      location: "هوكنهايم، راين-نيكار-كرايس",
      description:
        "منزل عائلي مستقل واسع في حي سكني هادئ في هوكنهايم، يتميز بمساحات معيشة مشرقة وحديقة خاصة وتشطيبات داخلية عصرية.\n\nيضم المنزل غرفة معيشة وطعام واسعة مفتوحة مع وصول مباشر إلى تراس جنوبي وحديقة منسّقة. مبني وفق أعلى معايير كفاءة الطاقة مع نوافذ ثلاثية الزجاج وتدفئة أرضية وأرضيات باركيه فاخرة.\n\nيحتوي الطابق العلوي على جناح رئيسي واسع مع حمام خاص، وثلاث غرف نوم إضافية مثالية للعائلة أو مكتب منزلي، بالإضافة إلى قبو كامل يوفر مساحة تخزين واسعة.",
      features: [
        "شرفة / بلكونة",
        "تراس",
        "جراج خاص",
        "موقف سيارة",
        "قبو / مخزن",
        "مطبخ مجهّز",
        "تدفئة أرضية",
        "حديقة خاصة",
      ],
    },
  },
  {
    id: "2",
    slug: "city-apartment",
    title: "City Apartment (Sample)",
    category: "Apartment",
    type: "Buy",
    price: "€ 445,000",
    priceLabel: "Purchase price",
    facts: "115 m²   |   3 Rooms   |   Apartment",
    location: "Schwetzingen, Rhein-Neckar-Kreis",
    image: "/images/featured-apartment.png",
    gallery: [
      "/images/featured-apartment.png",
      "/images/category-apartments.png",
      "/images/featured-townhouse.png",
      "/images/about-office.png",
      "/images/featured-house.png",
    ],
    badges: ["For Sale"],
    isVerified: true,
    specs: {
      propertyType: "Apartment",
      price: "€ 445,000",
      livingArea: "115 m²",
      rooms: "3",
      bedrooms: "2",
      bathrooms: "1.5",
      plotArea: "—",
      yearBuilt: "2021",
      energyCertificate: "A (48 kWh/m²a)",
    },
    description: {
      intro: "Modern city apartment in the heart of Schwetzingen with premium finishes, sunny balcony, and underground parking space.",
      body1: "Located within walking distance of the historic Schlossgarten and pedestrian zone, this contemporary condominium offers seamless urban living with quiet privacy.",
      body2: "Floor-to-ceiling windows flood the apartment with natural light. The fitted designer kitchen and modern bathroom with walk-in shower leave nothing to be desired.",
    },
    features: [
      "Balcony",
      "Elevator",
      "Parking space",
      "Cellar",
      "Fitted kitchen",
      "Floor heating",
    ],
    ar: {
      title: "شقة حديثة في وسط المدينة (نموذج)",
      category: "شقة",
      price: "€ 445,000",
      priceLabel: "سعر الشراء",
      facts: "115 م²  |  3 غرف  |  شقة",
      location: "شفيتسينغن، راين-نيكار-كرايس",
      description:
        "شقة عصرية في قلب شفيتسينغن بتشطيبات فاخرة وشرفة مشمسة وموقف سيارات تحت الأرض.\n\nتقع على مسافة قريبة سيراً على الأقدام من حديقة القصر التاريخية ومنطقة المشاة، وتوفر أسلوب حياة حضري هادئ بخصوصية كاملة.\n\nنوافذ ممتدة من الأرضية حتى السقف تمنح الشقة إضاءة طبيعية رائعة، مع مطبخ عصري مجهّز بالكامل وحمام حديث.",
      features: [
        "شرفة / بلكونة",
        "مصعد",
        "موقف سيارة",
        "قبو / مخزن",
        "مطبخ مجهّز",
        "تدفئة أرضية",
      ],
    },
  },
  {
    id: "3",
    slug: "townhouse",
    title: "Townhouse (Sample)",
    category: "House",
    type: "Buy",
    price: "€ 680,000",
    priceLabel: "Purchase price",
    facts: "180 m²   |   4 Rooms   |   House",
    location: "Walldorf, Rhein-Neckar-Kreis",
    image: "/images/featured-townhouse.png",
    gallery: [
      "/images/featured-townhouse.png",
      "/images/featured-house.png",
      "/images/about-office.png",
      "/images/featured-apartment.png",
      "/images/category-houses.png",
    ],
    badges: ["For Sale", "New"],
    isVerified: false,
    specs: {
      propertyType: "House",
      price: "€ 680,000",
      livingArea: "180 m²",
      rooms: "4",
      bedrooms: "3",
      bathrooms: "2",
      plotArea: "310 m²",
      yearBuilt: "2019",
      energyCertificate: "A (39 kWh/m²a)",
    },
    description: {
      intro: "Contemporary townhouse in Walldorf featuring low-energy construction, rooftop sun deck, and private garage.",
      body1: "Ideal for professionals and families, situated close to major tech employers, international schools, and transport links in Walldorf.",
      body2: "Bright, minimalist architecture with high ceilings, private patio garden, and premium solar-assisted heat pump heating system.",
    },
    features: [
      "Terrace",
      "Garage",
      "Parking space",
      "Cellar",
      "Fitted kitchen",
      "Floor heating",
      "Solar heating",
    ],
    ar: {
      title: "تاون هاوس عصري (نموذج)",
      category: "منزل",
      price: "€ 680,000",
      priceLabel: "سعر الشراء",
      facts: "180 م²  |  4 غرف  |  منزل",
      location: "فالدورف، راين-نيكار-كرايس",
      description:
        "تاون هاوس عصري في فالدورف ببناء موفّر للطاقة وتراس علوي مشمس وجراج خاص.\n\nمثالي للعائلات والمهنيين، ويقع بالقرب من كبرى الشركات التقنية والمدارس الدولية وشبكات المواصلات في فالدورف.\n\nتصميم معماري مشرق بأسقف عالية وحديقة فناء خاصة ونظام تدفئة بمضخة حرارية مدعومة بالطاقة الشمسية.",
      features: [
        "تراس",
        "جراج خاص",
        "موقف سيارة",
        "قبو / مخزن",
        "مطبخ مجهّز",
        "تدفئة أرضية",
        "تدفئة شمسية",
      ],
    },
  },
  {
    id: "4",
    slug: "apartment-hockenheim",
    title: "Apartment (Sample)",
    category: "Apartment",
    type: "Rent",
    price: "€ 1,250 / mo",
    priceLabel: "Cold rent",
    facts: "85 m²   |   2 Rooms   |   Apartment",
    location: "Hockenheim, Rhein-Neckar-Kreis",
    image: "/images/category-apartments.png",
    gallery: [
      "/images/category-apartments.png",
      "/images/featured-apartment.png",
      "/images/about-office.png",
      "/images/featured-house.png",
      "/images/featured-townhouse.png",
    ],
    badges: ["For Rent"],
    isVerified: false,
    specs: {
      propertyType: "Apartment",
      price: "€ 1,250 / mo",
      livingArea: "85 m²",
      rooms: "2",
      bedrooms: "1",
      bathrooms: "1",
      plotArea: "—",
      yearBuilt: "2020",
      energyCertificate: "A (45 kWh/m²a)",
    },
    description: {
      intro: "Charming 2-room rental apartment in Hockenheim with balcony and convenient access to local shops and commuter transit.",
      body1: "This well-lit rental unit features an open kitchen-living plan, quiet bedroom facing the inner courtyard, and a modern tiled bathroom.",
      body2: "Included in the rental is a dedicated basement storage room and an assigned surface parking space.",
    },
    features: [
      "Balcony",
      "Elevator",
      "Cellar",
      "Fitted kitchen",
      "Parking space",
    ],
    ar: {
      title: "شقة للإيجار في هوكنهايم (نموذج)",
      category: "شقة",
      price: "€ 1,250 / شهرياً",
      priceLabel: "الإيجار الأساسي",
      facts: "85 م²  |  2 غرفة  |  شقة",
      location: "هوكنهايم، راين-نيكار-كرايس",
      description:
        "شقة جميلة من غرفتين للإيجار في هوكنهايم مع شرفة وسهولة الوصول للمحلات المحلية ووسائل النقل.\n\nتتميز بمطبخ مفتوح على غرفة المعيشة وغرفة نوم هادئة مطلة على الفناء الداخلي وحمام عصري، مع غرفة تخزين وموقف سيارة مخصص.",
      features: [
        "شرفة / بلكونة",
        "مصعد",
        "قبو / مخزن",
        "مطبخ مجهّز",
        "موقف سيارة",
      ],
    },
  },
  {
    id: "5",
    slug: "building-plot",
    title: "Building Plot (Sample)",
    category: "Land & Plots",
    type: "Buy",
    price: "€ 385,000",
    priceLabel: "Purchase price",
    facts: "650 m² plot   |   Land & Plots",
    location: "Ketsch, Rhein-Neckar-Kreis",
    image: "/images/category-land.png",
    gallery: [
      "/images/category-land.png",
      "/images/featured-house.png",
      "/images/category-houses.png",
      "/images/about-office.png",
      "/images/featured-apartment.png",
    ],
    badges: ["For Sale"],
    isVerified: false,
    specs: {
      propertyType: "Land & Plots",
      price: "€ 385,000",
      livingArea: "650 m² plot",
      rooms: "—",
      bedrooms: "—",
      bathrooms: "—",
      plotArea: "650 m²",
      yearBuilt: "—",
      energyCertificate: "Not applicable",
    },
    description: {
      intro: "Fully serviced residential building plot in a prime location in Ketsch, ready for immediate construction of a single or two-family dwelling.",
      body1: "Rare opportunity to acquire a spacious 650 m² building plot in an established, quiet residential area near the Rhine meadows.",
      body2: "Full municipal connections (water, power, high-speed fibre) are ready at the street boundary. Permissible building plan allows two full stories plus attic.",
    },
    features: [
      "Fully developed (erschlossen)",
      "South orientation",
      "Quiet cul-de-sac",
      "Building permit available",
    ],
    ar: {
      title: "قطعة أرض للبناء (نموذج)",
      category: "أراضي وقطع بناء",
      price: "€ 385,000",
      priceLabel: "سعر الشراء",
      facts: "أرض 650 م²  |  أراضي وقطع بناء",
      location: "كيتش، راين-نيكار-كرايس",
      description:
        "قطعة أرض سكنية مكتملة المرافق في موقع مميز في كيتش، جاهزة فوراً لبناء منزل عائلي أو منزل لعائلتين.\n\nفرصة نادرة لامتلاك أرض بمساحة 650 م² في حي سكني هادئ مع كامل التوصيلات (مياه، كهرباء، إنترنت فائق السرعة) وتصريح بناء جاهز.",
      features: [
        "مكتملة المرافق",
        "واجهة جنوبية",
        "شارع هادئ",
        "تصريح بناء متاح",
      ],
    },
  },
  {
    id: "6",
    slug: "commercial-space",
    title: "Commercial Space (Sample)",
    category: "Commercial",
    type: "Rent",
    price: "€ 3,800 / mo",
    priceLabel: "Rent",
    facts: "320 m²   |   Commercial",
    location: "Mannheim, Rhein-Neckar-Kreis",
    image: "/images/category-commercial.png",
    gallery: [
      "/images/category-commercial.png",
      "/images/about-office.png",
      "/images/featured-apartment.png",
      "/images/featured-townhouse.png",
      "/images/featured-house.png",
    ],
    badges: ["For Rent"],
    isVerified: false,
    specs: {
      propertyType: "Commercial",
      price: "€ 3,800 / mo",
      livingArea: "320 m²",
      rooms: "Open plan",
      bedrooms: "—",
      bathrooms: "2",
      plotArea: "—",
      yearBuilt: "2017",
      energyCertificate: "C (85 kWh/m²a)",
    },
    description: {
      intro: "Flexible commercial and office floor space in Mannheim with excellent highway connections and dedicated client parking.",
      body1: "Designed for modern work styles, this 320 m² commercial suite offers an open-plan workspace, separate conference room, server room, and employee kitchen.",
      body2: "High-grade IT cabling, air conditioning, and access control infrastructure are fully installed.",
    },
    features: [
      "Elevator",
      "Parking space",
      "Air conditioning",
      "High speed fibre",
      "Meeting room",
    ],
    ar: {
      title: "مساحة تجارية ومكتبية (نموذج)",
      category: "تجاري",
      price: "€ 3,800 / شهرياً",
      priceLabel: "الإيجار الشهري",
      facts: "320 م²  |  تجاري",
      location: "مانهايم، راين-نيكار-كرايس",
      description:
        "مساحة تجارية ومكتبية مرنة في مانهايم مع سهولة الوصول للطرق السريعة ومواقف مخصصة للعملاء.\n\nمصممة لبيئات العمل الحديثة بمساحة 320 م² وتشمل مساحة عمل مفتوحة وغرفة اجتماعات مستقلة وغرفة خوادم ومطبخ للموظفين مع تكييف وإنترنت فائق السرعة.",
      features: [
        "مصعد",
        "موقف سيارة",
        "تكييف مركزي",
        "إنترنت فائق السرعة",
        "غرفة اجتماعات",
      ],
    },
  },
];

export function getPropertyBySlug(slug: string): Property | undefined {
  return ALL_PROPERTIES.find((p) => p.slug === slug);
}
