# Nashwan Immobilien — Admin Dashboard & CMS Architecture & Requirements

## 1. Executive Summary

This document specifies the architecture, functional requirements, data schemas, and integration contracts for the **Nashwan Immobilien Content Management System (CMS)** and **Filament Admin Dashboard**.

The goal is to provide non-technical administrators with WordPress-like content management flexibility for pages, sections, media, navigation, global settings, and SEO, while preserving the custom Next.js frontend design, typography (Manrope & Inter), and high-performance server-rendered architecture.

---

## 2. Core Architecture & Tech Stack

- **Backend Application:** Laravel 11/12 running in `./backend/`
- **Administrative Panel:** Filament v3 running at `/admin`
- **Database Engine:** MySQL in production, SQLite in local testing/staging
- **Authentication:**
  - Admin & Backoffice Staff: Filament Session-based Guards (`web`) with Role-Based Access Control (RBAC).
  - Client Portal & API Consumers: Laravel Sanctum Bearer tokens (`sanctum`).
- **Frontend Application:** Next.js 14+ App Router in repository root.
- **Content Delivery API:** RESTful JSON API under `/api/v1/cms/*` and `/api/v1/settings/*`.
- **Revalidation & Sync:** Instant on-demand revalidation endpoint `/api/revalidate` on Next.js triggered by Laravel model events/webhooks.

---

## 3. Role-Based Access Control (RBAC) Specification

The system enforces 5 distinct roles:

| Role | Key Permissions | Access Scope |
| :--- | :--- | :--- |
| **Super Admin** | Full access to all modules, users, security, backups, and system settings. Cannot be deleted or degraded. | `/admin` (Full) |
| **Admin** | Full management of pages, sections, properties, requests, appointments, media, and general settings. Cannot manage Super Admins or API keys. | `/admin` (Restricted) |
| **Editor** | Create and edit pages, manage media library, update SEO metadata, edit homepage sections, view properties. Cannot delete pages, manage users, or change system settings. | `/admin` (Content Only) |
| **Property Agent** | View and manage properties, review client property viewings (appointments), access exposés, review valuation requests. No access to CMS pages or global site settings. | `/admin` (Real Estate Only) |
| **Client** | Registered portal customer. Has no access to `/admin`. Accesses their own exposés, search requests, appointments, and valuation reports via `/account/*`. | Client Portal Only |

---

## 4. CMS Page & Dynamic Section Architecture

### 4.1 Page Entity (`pages` table)
- `id` (bigint, PK)
- `title` (string)
- `slug` (string, unique index)
- `parent_id` (foreignId to `pages`, nullable)
- `template` (enum: `default`, `homepage`, `landing`, `legal`, `contact`)
- `status` (enum: `draft`, `published`, `scheduled`, `archived`)
- `published_at` (timestamp, nullable)
- `seo_meta` (json: title, description, og_image, canonical, keywords, noindex)
- `sort_order` (integer, default 0)
- `timestamps`, `softDeletes`

### 4.2 Dynamic Page Sections (`page_sections` table)
Pages are composed of modular sections matching existing Next.js React components:
- `id` (bigint, PK)
- `page_id` (foreignId to `pages`, cascade on delete)
- `section_type` (enum: see Registry below)
- `title` (string, internal reference or section headline)
- `content` (json: structured validated fields tailored per component)
- `settings` (json: theme, dark/light variant, spacing, container width)
- `sort_order` (integer, default 0)
- `is_active` (boolean, default true)
- `timestamps`

### 4.3 Section Registry & Component Mapping
| Section Type | Frontend React Component | Configurable Fields |
| :--- | :--- | :--- |
| `hero` | `@/components/home/Hero` | headline, subheadline, background_image, cta_primary_text, cta_primary_link, cta_secondary_text, cta_secondary_link, show_search_box |
| `featured_properties` | `@/components/home/FeaturedProperties` | section_badge, headline, description, property_filter (all/featured/count), view_all_link |
| `property_types` | `@/components/home/PropertyTypes` | headline, subheadline, categories (title, icon, link, count) |
| `about_us` | `@/components/home/AboutSection` | title, subtitle, badges, narrative_paragraphs, stats_counter, founder_image, cta_button |
| `services` | `@/components/home/ServicesSection` | section_title, subtitle, services_list (title, description, icon, link, image) |
| `how_it_works` | `@/components/home/HowItWorks` | steps (step_number, title, description, icon) |
| `why_choose_us` | `@/components/home/WhyChooseUs` | theme (dark), headline, subheadline, highlight_cards (icon, title, text) |
| `consultation_cta` | `@/components/home/ConsultationCTA` | badge, heading, description, button_text, button_url, form_embedded |
| `contact_location` | `@/components/home/ContactSection` | address, city, phone, email, opening_hours, google_maps_embed, appointment_cta |
| `text_image` | Generic Content Component | layout (image_left / image_right), title, body_markdown, image_url, cta |
| `faq_accordion` | Generic FAQ Component | headline, faq_items (question, answer) |
| `gallery` | Generic Gallery Component | images_list (url, caption, alt), layout_grid |

---

## 5. Global Website Content & Settings (`site_settings` table)

Global configurations are stored as structured key-value entries grouped by domain:
- `group`: `general`, `header`, `footer`, `contact`, `social`, `seo`
- `key`: unique setting key
- `value`: text or json payload
- `type`: `text`, `textarea`, `image`, `json`, `boolean`

Exposed settings:
1. **Brand & Assets:** Primary Logo (light/dark), Favicon, Brand Wordmark.
2. **Navigation:** Header menu items, dropdowns, Call-To-Action buttons.
3. **Footer:** Brand description, 5 navigation columns, copyright text, designer credit (`Designed by Qeema Tech 2026`).
4. **Social Links:** WhatsApp, Instagram, Facebook, TikTok, X (Twitter).
5. **Contact & Office Info:** Main office address (Hockenheim), phone number, email, business hours, emergency contact.
6. **Banners & Announcements:** Site-wide top announcement bar (text, link, active flag).

---

## 6. Media Library Specifications

- Centralized asset repository supporting drag-and-drop upload.
- Allowed mime types: `image/jpeg`, `image/png`, `image/webp`, `image/svg+xml`, `application/pdf`, `video/mp4`.
- Automated generation of WebP thumbnails and optimized responsive sizes (large: 1920px, medium: 800px, thumb: 300px).
- Metadata management: Title, Alt text (essential for accessibility and SEO), Caption, Folder/Collection categorization.
- Storage isolation:
  - `public/media`: Website public images, gallery assets, logos.
  - `private/documents`: Client deeds, land registry excerpts, confidential valuation PDFs.

---

## 7. SEO & Open Graph Management

- Per-page and per-property meta title and meta description with character count indicators.
- Automatic canonical URL generation pointing to canonical frontend origin.
- Open Graph tags (`og:title`, `og:description`, `og:image`, `og:type`).
- Twitter Card tags (`summary_large_image`).
- Search engine robots control (`index, follow` / `noindex, nofollow`).
- Automated XML Sitemap generation at `/sitemap.xml` listing all published pages and active property listings.
- 301 and 302 Redirect manager to prevent broken links.

---

## 8. Next.js Frontend Integration Strategy

1. **Hydration with Fallback:** Frontend pages request content from `/api/v1/cms/pages/{slug}` and `/api/v1/settings`. If the backend is unreachable or the page is in initial state, components smoothly render the high-fidelity Figma default content so the user experience is never interrupted.
2. **Dynamic Route `/pages/[slug]`:** Any new page created in the CMS is immediately accessible on Next.js via dynamic catch-all or slug route.
3. **On-Demand Revalidation:** When an administrator publishes changes in Filament, Laravel issues an HTTP POST to Next.js `/api/revalidate?secret=...` revalidating the affected route cache instantaneously without rebuilding the application.
