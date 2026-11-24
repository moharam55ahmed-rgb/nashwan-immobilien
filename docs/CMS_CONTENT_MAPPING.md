# Nashwan Immobilien — CMS Content & Frontend Component Mapping

This document provides a 1-to-1 mapping between every Next.js frontend route, React component, and its corresponding Laravel CMS entity or administrative resource.

---

## 1. Global Layout & Components

| Frontend Component | Source Path | CMS Resource / Model | Configurable Content Fields |
| :--- | :--- | :--- | :--- |
| **Navbar (Pill Header)** | `src/components/layout/Navbar.tsx` | `SiteSetting` (group: `header`) | - Brand Logo (light)<br>- Navigation links (label, URL, sort order)<br>- Services dropdown menu items<br>- Top CTA button text & destination (`/consultation`)<br>- Language switchers (EN/DE) |
| **Footer (Editorial Dark)** | `src/components/layout/Footer.tsx` | `SiteSetting` (group: `footer`, `social`, `general`) | - Brand Wordmark ("Nashwan Immobilien")<br>- Subtitle / tagline<br>- Brand description paragraph<br>- 5 Link columns (Navigation, Services, Legal, Contact)<br>- Social Media links (WhatsApp, Instagram, Facebook, TikTok, X)<br>- Copyright text ("© 2026 Nashwan Immobilien")<br>- Developer credit link ("Designed by Qeema Tech 2026", `https://qeematech.net`) |

---

## 2. Homepage Sections (`src/app/page.tsx`)

| Section & Component | Source Path | CMS Section Type (`page_sections`) | Configurable Fields |
| :--- | :--- | :--- | :--- |
| **01. Hero** | `src/components/home/Hero.tsx` | `hero` | - `headline`: "Find a Place That Feels Like Home."<br>- `subheadline`: Regional description<br>- `background_image`: Media library asset URL<br>- `primary_cta_text` & `link`<br>- `secondary_cta_text` & `link`<br>- `search_box_enabled`: boolean |
| **02. Featured Properties** | `src/components/home/FeaturedProperties.tsx` | `featured_properties` | - `badge`: "Selected Portfolio"<br>- `headline`: "Featured Properties"<br>- `description`: intro copy<br>- `limit`: number of properties to display (default: 3)<br>- Automatically queries `Property::where('is_featured', true)` |
| **03. Property Types** | `src/components/home/PropertyTypes.tsx` | `property_types` | - `badge`: "Explore Categories"<br>- `headline`: "Properties by Type"<br>- `categories`: Array of `{ title, image, count_label, filter_type }` |
| **04. About Section** | `src/components/home/AboutSection.tsx` | `about_us` | - `badge`: "About Us"<br>- `headline`: "Personal Brokerage with Clear Processes"<br>- `body_text`: editorial paragraphs<br>- `founder_quote`: quote text & author<br>- `media_image`: Media library image<br>- `stats`: `[{ number: '15+', label: 'Years of Experience' }]` |
| **05. Services Section** | `src/components/home/ServicesSection.tsx` | `services` | - `badge`: "What We Do"<br>- `headline`: "Comprehensive Real Estate Services"<br>- `services`: Array of `{ title, desc, icon, href, image }` (Sell, Rent, Buy, Valuation) |
| **06. How It Works** | `src/components/home/HowItWorks.tsx` | `how_it_works` | - `headline`: "Our 4-Step Process"<br>- `steps`: Array of `{ number: '01', title, description }` |
| **07. Why Choose Us** | `src/components/home/WhyChooseUs.tsx` | `why_choose_us` | - `theme`: dark panel (`#1C1C1C`)<br>- `headline`: "Why Nashwan & Partner"<br>- `features`: Array of `{ icon, title, description }` |
| **08. Consultation CTA** | `src/components/home/ConsultationCTA.tsx` | `consultation_cta` | - `headline`: "Plan Your Next Real Estate Step"<br>- `subheadline`: explanatory copy<br>- `cta_label`: "Book a Consultation"<br>- `contact_phone`: "+49 176 63262176" |
| **09. Contact & Location** | `src/components/home/ContactSection.tsx` | `contact_location` | - `headline`: "Visit Us in Hockenheim"<br>- `address`: "Hinter Den Bergen 14A, 68766 Hockenheim"<br>- `business_hours`: "Mon - Fri: 09:00 - 18:00"<br>- `map_embed_url`: Google Maps embed link |

---

## 3. Dedicated CMS & Content Pages

| Frontend Route | Next.js Page | CMS Page Slug | Template | Editable Content |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | `home` | `homepage` | All 9 homepage sections above, SEO title, meta description, OG image. |
| `/about` | `src/app/about/page.tsx` | `about` | `default` | About history, team members, mission, certifications, gallery. |
| `/contact` | `src/app/contact/page.tsx` | `contact` | `contact` | Office details, contact form settings, inquiry email recipients. |
| `/pages/[slug]` | `src/app/pages/[slug]/page.tsx` | `[slug]` | `default` / `landing` | Dynamic CMS pages created in Filament with dynamic sections registry. |
| `/imprint` | `src/app/imprint/page.tsx` | `imprint` | `legal` | German Impressum legal disclosure (§ 5 TMG), VAT ID, register court. |
| `/privacy` | `src/app/privacy/page.tsx` | `privacy` | `legal` | GDPR (DSGVO) privacy policy, data protection officer details. |
| `/terms` | `src/app/terms/page.tsx` | `terms` | `legal` | General Terms & Conditions (AGB). |

---

## 4. Real Estate Core Business Modules

| Frontend Route | User Action | CMS / Admin Resource in Filament | Capabilities |
| :--- | :--- | :--- | :--- |
| `/properties` & `/properties/[id]` | Public browsing & filtering | `PropertyResource` | - Full property CRUD<br>- Price, living area, plot, rooms<br>- Image gallery upload & ordering<br>- Energy certificate classification<br>- Amenities toggles (balcony, terrace, elevator)<br>- Featured toggle & Publication status |
| `/services/valuation` | Submit free property valuation | `ValuationRequestResource` | - View complete 7-step submission<br>- Review property specifications<br>- Enter market valuation range (€ min - max)<br>- Generate and upload valuation report PDF<br>- Update status (`pending`, `reviewing`, `completed`) |
| `/services/sell-or-rent` | Submit sell/rent inquiry | `PropertyRequestResource` | - Review property information<br>- Inspect owner contact details<br>- Download client property photos/documents<br>- Manage workflow status |
| `/services/search-request` | Submit search profile (buy/rent) | `SearchRequestResource` | - Review buyer/tenant criteria<br>- Match against existing properties in database<br>- Update request status |
| `/account/appointments` | Book & view property viewings | `AppointmentResource` | - Approve, reschedule, or cancel client appointments<br>- Assign property agents<br>- Internal notes & confirmation alerts |
| `/account/exposes/*` | Request & download property exposés | `PropertyExposeResource` | - Upload signed NDA / full exposé PDF<br>- Grant or revoke client access permissions |
