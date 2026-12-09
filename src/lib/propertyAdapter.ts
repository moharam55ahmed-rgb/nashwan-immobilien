import { Property } from "@/data/properties";
import { normalizeMediaUrl } from "@/lib/media";

/**
 * Adapts a backend Laravel Property API item into the Next.js Property interface
 * ensuring full visual and functional fidelity across all frontend components.
 */
export function adaptBackendProperty(p: any): Property {
  // Normalize images
  const images: string[] = Array.isArray(p.images) && p.images.length > 0
    ? p.images.map((img: any) =>
        normalizeMediaUrl(typeof img === "string" ? img : img.url) || "/images/hero-main.png"
      )
    : [normalizeMediaUrl(p.image || p.image_url) || "/images/hero-main.png"];

  const primaryRaw =
    Array.isArray(p.images) ? p.images.find((img: any) => img.is_primary)?.url : null;
  const primaryImage: string =
    normalizeMediaUrl(primaryRaw) || images[0] || "/images/hero-main.png";

  const isRent = String(p.type || "").toLowerCase() === "rent";
  const type: "Buy" | "Rent" = isRent ? "Rent" : "Buy";

  const numPrice = Number(p.price || 0);
  const formattedPrice =
    p.formatted_price ||
    (isRent
      ? `€ ${numPrice.toLocaleString("de-DE")} / mo`
      : `€ ${numPrice.toLocaleString("de-DE")}`);

  const livingArea = p.living_area ? `${p.living_area} m²` : "—";
  const rooms = p.rooms ? `${p.rooms} Rooms` : "—";
  const categoryRaw = p.property_category || "House";
  const validCategories = ["House", "Apartment", "Land & Plots", "Commercial"] as const;
  const category = (validCategories.find(
    (c) => c.toLowerCase() === categoryRaw.toLowerCase()
  ) || "House") as "House" | "Apartment" | "Land & Plots" | "Commercial";

  const city = p.city || "Hockenheim";
  const region = p.region || "Rhein-Neckar-Kreis";
  const location = `${city}, ${region}`;

  return {
    id: String(p.id),
    slug: p.slug || `property-${p.id}`,
    title: p.title || "Exceptional Property",
    category,
    type,
    price: formattedPrice,
    priceLabel: isRent ? "Cold rent" : "Purchase price",
    facts: `${livingArea}   |   ${rooms}   |   ${category}`,
    location,
    image: primaryImage,
    gallery: images.length > 0 ? images : [primaryImage],
    badges: [type === "Buy" ? "For Sale" : "For Rent"],
    isVerified: true,
    specs: {
      propertyType: category,
      price: formattedPrice,
      livingArea,
      rooms: String(p.rooms || "—"),
      bedrooms: String(p.bedrooms || "—"),
      bathrooms: String(p.bathrooms || "—"),
      plotArea: p.plot_area ? `${p.plot_area} m²` : "—",
      yearBuilt: String(p.year_built || "—"),
      energyCertificate: p.energy_class
        ? `Class ${p.energy_class}`
        : p.energy_certificate_type || "In preparation",
    },
    description: {
      intro:
        typeof p.description === "string"
          ? p.description
          : p.description?.intro ||
            `${p.title} situated in a prime residential area of ${city}.`,
      body1:
        p.description?.body1 ||
        `This exceptional ${category.toLowerCase()} combines high-quality fittings with thoughtful space planning and convenient access to the Rhein-Neckar metropolitan area.`,
      body2:
        p.description?.body2 ||
        `For further inquiries or to arrange a personal viewing appointment, please contact our team at Nashwan Immobilien.`,
    },
    custom_fields: p.custom_fields || null,
    features: [
      p.has_balcony ? "Balcony" : null,
      p.has_terrace ? "Terrace" : null,
      p.has_garage ? "Garage / Parking" : null,
      p.has_basement ? "Basement" : null,
      p.has_elevator ? "Elevator" : null,
      p.energy_class ? `Energy Class ${p.energy_class}` : null,
      p.condition ? p.condition : null,
    ].filter(Boolean) as string[],
    de: {
      title: p.title_de || p.title || "Ausgewählte Immobilie",
      category:
        p.property_category_de ||
        (category === "Apartment"
          ? "Wohnung"
          : category === "Land & Plots"
          ? "Grundstück"
          : category === "Commercial"
          ? "Gewerbe"
          : "Haus"),
      price:
        p.formatted_price_de ||
        (isRent
          ? `€ ${numPrice.toLocaleString("de-DE")} / Monat`
          : `€ ${numPrice.toLocaleString("de-DE")}`),
      priceLabel: isRent ? "Kaltmiete" : "Kaufpreis",
      facts: `${p.living_area ? `${p.living_area} m²` : "—"}   |   ${p.rooms ? `${p.rooms} Zimmer` : "—"}   |   ${
        p.property_category_de ||
        (category === "Apartment"
          ? "Wohnung"
          : category === "Land & Plots"
          ? "Grundstück"
          : category === "Commercial"
          ? "Gewerbe"
          : "Haus")
      }`,
      location: `${p.city_de || city}, ${p.region_de || region}`,
      description: p.description_de || undefined,
      features: [
        p.has_balcony ? "Balkon" : null,
        p.has_terrace ? "Terrasse" : null,
        p.has_garage ? "Garage / Stellplatz" : null,
        p.has_basement ? "Keller" : null,
        p.has_elevator ? "Aufzug" : null,
        p.energy_class ? `Energieklasse ${p.energy_class}` : null,
        p.condition_de || p.condition || null,
      ].filter(Boolean) as string[],
    },
    ar: {
      title: p.title_ar || p.title || "عقار مميز",
      category:
        p.property_category_ar ||
        (category === "Apartment"
          ? "شقة"
          : category === "Land & Plots"
          ? "أرض"
          : category === "Commercial"
          ? "تجاري"
          : "منزل"),
      price: p.formatted_price_ar || formattedPrice,
      priceLabel: isRent ? "الإيجار الشهري" : "سعر البيع",
      facts: `${p.living_area ? `${p.living_area} م²` : "—"}   |   ${p.rooms ? `${p.rooms} غرف` : "—"}   |   ${
        p.property_category_ar ||
        (category === "Apartment" ? "شقة" : category === "Commercial" ? "تجاري" : "منزل")
      }`,
      location: `${p.city_ar || city}، ${p.region_ar || "راين-نيكار-كرايس"}`,
      description: p.description_ar || undefined,
      features: [
        p.has_balcony ? "شرفة / بلكونة" : null,
        p.has_terrace ? "تراس" : null,
        p.has_garage ? "جراج / موقف سيارات" : null,
        p.has_basement ? "قبو / بدروم" : null,
        p.has_elevator ? "مصعد" : null,
        p.energy_class ? `فئة الطاقة ${p.energy_class}` : null,
        p.condition_ar || p.condition || null,
      ].filter(Boolean) as string[],
    },
  };
}
