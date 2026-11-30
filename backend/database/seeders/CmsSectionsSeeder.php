<?php

namespace Database\Seeders;

use App\Models\Page;
use App\Models\PageSection;
use Illuminate\Database\Seeder;

class CmsSectionsSeeder extends Seeder
{
    public function run(): void
    {
        // =========================================================================
        // 01. HOME PAGE (`/` or slug: `home`)
        // =========================================================================
        $homePage = Page::updateOrCreate(
            ['slug' => 'home'],
            [
                'title' => 'Home — Nashwan & Partner Immobilien',
                'template' => 'homepage',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 1,
                'meta_title' => 'Nashwan & Partner Immobilien | Exceptional Real Estate in Hockenheim',
                'meta_description' => 'Discover exceptional properties for sale and rent across the Rhein-Neckar-Kreis region with personal advisory and transparent digital processes.',
            ]
        );

        $homeSections = [
            [
                'section_type' => 'hero',
                'title' => 'Hero Banner with Search Box',
                'sort_order' => 1,
                'is_active' => true,
                'content' => [
                    'headline' => 'Find a Place That Feels Like Home.',
                    'subheadline' => 'Discover exceptional properties for sale and rent across the Rhein-Neckar-Kreis region.',
                    'background_image' => '/images/hero-main.png',
                    'primary_cta_text' => 'Explore Properties',
                    'primary_cta_link' => '/properties',
                    'secondary_cta_text' => 'Book a Consultation',
                    'secondary_cta_link' => '#consultation',
                ],
            ],
            [
                'section_type' => 'featured_properties',
                'title' => 'Featured Properties Showcase',
                'sort_order' => 2,
                'is_active' => true,
                'content' => [
                    'badge' => 'Selected Portfolio',
                    'headline' => 'Featured Properties in Prime Locations',
                    'subheadline' => 'Handpicked residential villas, townhouses, and penthouses currently available.',
                    'limit' => 6,
                    'cta_text' => 'View all properties',
                    'cta_link' => '/properties',
                ],
            ],
            [
                'section_type' => 'property_types',
                'title' => 'Explore by Property Type',
                'sort_order' => 3,
                'is_active' => true,
                'content' => [
                    'badge' => 'Explore Categories',
                    'headline' => 'Find Exactly What Fits Your Life',
                    'subheadline' => 'From detached family villas to modern city condominiums and commercial spaces.',
                ],
            ],
            [
                'section_type' => 'about_us',
                'title' => 'About Nashwan & Partner (Home Intro)',
                'sort_order' => 4,
                'is_active' => true,
                'content' => [
                    'badge' => 'About Nashwan & Partner',
                    'headline' => 'More Than Property. A Partner You Can Trust.',
                    'lead_text' => 'Licensed real estate broker §34c GewO · IHK Rhein-Neckar-Kreis',
                    'body' => 'From the first search to the viewing, we advise you personally — clearly and without pressure.',
                    'image' => '/images/about-office.png',
                    'cta_text' => 'Learn more about us',
                    'cta_link' => '/about',
                ],
            ],
            [
                'section_type' => 'services',
                'title' => 'Our Core Real Estate Services',
                'sort_order' => 5,
                'is_active' => true,
                'content' => [
                    'badge' => 'Our Services',
                    'headline' => 'Four Ways We Help You Move Forward',
                    'subheadline' => 'Tailored real estate brokerage and advisory services for buyers, sellers, and tenants.',
                ],
            ],
            [
                'section_type' => 'how_it_works',
                'title' => 'Our 4-Step Process',
                'sort_order' => 6,
                'is_active' => true,
                'content' => [
                    'badge' => 'How It Works',
                    'headline' => 'From Initial Contact to Your New Front Door',
                    'subheadline' => 'A transparent, step-by-step guidance designed to make real estate transactions simple and stress-free.',
                ],
            ],
            [
                'section_type' => 'why_choose_us',
                'title' => 'Why Choose Us (Dark Section)',
                'sort_order' => 7,
                'is_active' => true,
                'content' => [
                    'badge' => 'Why Nashwan & Partner',
                    'headline' => 'Why Discerning Clients Choose Nashwan & Partner',
                    'subheadline' => 'Independent boutique advisory with modern technology and certified local brokerage expertise.',
                ],
                'settings' => [
                    'dark_mode' => true,
                ],
            ],
            [
                'section_type' => 'consultation_cta',
                'title' => 'Consultation Booking Banner',
                'sort_order' => 8,
                'is_active' => true,
                'content' => [
                    'badge' => 'Free Consultation',
                    'headline' => 'Ready to Discuss Your Property Plans?',
                    'subheadline' => 'Schedule a confidential in-person or phone consultation with our certified real estate experts in Hockenheim.',
                    'primary_cta_text' => 'Book a Consultation',
                    'primary_cta_link' => '/contact',
                    'secondary_cta_text' => 'Call +49 176 63262176',
                    'secondary_cta_link' => 'tel:+4917663262176',
                ],
            ],
            [
                'section_type' => 'contact_location',
                'title' => 'Visit Us in Hockenheim / Contact & Location',
                'sort_order' => 9,
                'is_active' => true,
                'content' => [
                    'badge' => 'Location & Contact',
                    'headline' => 'Visit Us in Hockenheim',
                    'address' => 'Hinter Den Bergen 14A, 68766 Hockenheim',
                    'phone' => '+49 176 63262176',
                    'email' => 'info@nashwan-immobilien.de',
                    'hours' => 'Mon – Fri: 09:00 – 18:00 | Sat: By Appointment',
                ],
            ],
        ];

        foreach ($homeSections as $sec) {
            PageSection::updateOrCreate(
                ['page_id' => $homePage->id, 'section_type' => $sec['section_type']],
                $sec
            );
        }

        // =========================================================================
        // 02. ABOUT US PAGE (`/about` or slug: `about`)
        // =========================================================================
        $aboutPage = Page::updateOrCreate(
            ['slug' => 'about'],
            [
                'title' => 'About Us — Nashwan & Partner Immobilien',
                'template' => 'default',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 2,
                'meta_title' => 'About Us | Nashwan & Partner Immobilien',
                'meta_description' => 'Learn more about our team, our certified brokerage approach in Hockenheim, and how we help clients across Rhein-Neckar-Kreis.',
            ]
        );

        $aboutSections = [
            [
                'section_type' => 'about_hero',
                'title' => 'Hero Header with Carved Location Notch',
                'sort_order' => 1,
                'is_active' => true,
                'content' => [
                    'badge' => 'About Nashwan & Partner',
                    'headline' => "Real Estate. \nWith Clarity \nand Confidence.",
                    'subheadline' => 'Nashwan & Partner Immobilien is a real estate brokerage in Hockenheim, brokering apartments, houses, land and commercial properties for sale and rent across the Rhein-Neckar-Kreis region.',
                    'background_image' => '/images/about-office.png',
                    'location_title' => 'Based in Hockenheim',
                    'location_subtitle' => 'Rhein-Neckar-Kreis region, Germany',
                ],
            ],
            [
                'section_type' => 'about_intro',
                'title' => 'Who We Are & Company Story',
                'sort_order' => 2,
                'is_active' => true,
                'content' => [
                    'badge' => 'Who We Are',
                    'headline' => 'A Local Brokerage for the Rhein-Neckar-Kreis Region.',
                    'lead_text' => 'Nashwan & Partner Immobilien supports clients who want to buy or rent property in Hockenheim and the wider Rhein-Neckar-Kreis region — from the first search to the viewing, with clear digital processes along the way.',
                    'body' => 'We focus on personal guidance and complete transparency. Whether you are searching for your first family home, a rental apartment close to work, or looking to sell an existing property, our licensed brokerage ensures a compliant, organized, and stress-free experience.',
                ],
            ],
            [
                'section_type' => 'services_overview',
                'title' => 'Our 4 Core Services Grid',
                'sort_order' => 3,
                'is_active' => true,
                'content' => [
                    'badge' => 'What We Offer',
                    'headline' => 'Our Services',
                    'subheadline' => 'Four ways to work with us — each leads to its own tailored process or consultation.',
                    'services' => [
                        [
                            'num' => '01',
                            'title' => 'Buy Properties',
                            'desc' => 'Browse available properties for purchase across the region.',
                            'action' => 'Browse properties',
                            'href' => '/properties?type=buy',
                        ],
                        [
                            'num' => '02',
                            'title' => 'Rent Properties',
                            'desc' => 'Browse available rental apartments, houses, and commercial spaces.',
                            'action' => 'View rentals',
                            'href' => '/properties?type=rent',
                        ],
                        [
                            'num' => '03',
                            'title' => 'Property Search Request',
                            'desc' => 'Submit your detailed criteria for a property to buy or rent.',
                            'action' => 'Submit request',
                            'href' => '/services/search-request',
                        ],
                        [
                            'num' => '04',
                            'title' => 'Free Property Valuation',
                            'desc' => 'Request an accurate market valuation, prepared manually by our office.',
                            'action' => 'Request valuation',
                            'href' => '/services/valuation',
                        ],
                    ],
                ],
            ],
            [
                'section_type' => 'legal_compliance',
                'title' => 'Professional Licensing & Legal Information (§34c GewO)',
                'sort_order' => 4,
                'is_active' => true,
                'content' => [
                    'badge' => 'Professional Information',
                    'license_highlight' => '§34c',
                    'headline' => 'Licensed real estate broker in Hockenheim, Germany.',
                    'subheadline' => 'Operating in strict compliance with German regulatory standards under § 34c Abs. 1 Gewerbeordnung (GewO).',
                    'details' => [
                        ['label' => 'Company', 'value' => 'Nashwan & Partner Immobilien'],
                        ['label' => 'Owner', 'value' => 'Nashwan Darman'],
                        ['label' => 'Office', 'value' => 'Hinter Den Bergen 14A, 68766 Hockenheim, Germany'],
                        ['label' => 'Phone', 'value' => '+49 176 63262176'],
                        ['label' => 'Email', 'value' => 'info@nashwan-immobilien.de'],
                        ['label' => 'Licence', 'value' => '§34c Abs. 1 GewO'],
                        ['label' => 'Supervisory Authority', 'value' => 'IHK Rhein-Neckar-Kreis, L 1, 2, 68161 Mannheim'],
                    ],
                ],
            ],
            [
                'section_type' => 'about_cta',
                'title' => 'Consultation Booking Call-to-Action Banner',
                'sort_order' => 5,
                'is_active' => true,
                'content' => [
                    'badge' => 'Free Initial Consultation',
                    'headline' => "Let’s Talk About \nYour Property Plans.",
                    'subheadline' => 'Whether buying, selling, or renting — schedule an appointment with our office to discuss your options.',
                    'primary_cta_text' => 'Book a Consultation',
                    'primary_cta_link' => '/contact',
                    'secondary_cta_text' => 'Contact Us',
                    'secondary_cta_link' => '/contact',
                ],
            ],
        ];

        foreach ($aboutSections as $sec) {
            PageSection::updateOrCreate(
                ['page_id' => $aboutPage->id, 'section_type' => $sec['section_type']],
                $sec
            );
        }

        // =========================================================================
        // 03. SERVICES PAGE (`/services` or slug: `services`)
        // =========================================================================
        $servicesPage = Page::updateOrCreate(
            ['slug' => 'services'],
            [
                'title' => 'Services — Nashwan & Partner Immobilien',
                'template' => 'default',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 3,
                'meta_title' => 'Real Estate Services | Nashwan & Partner Immobilien',
                'meta_description' => 'Comprehensive real estate services in Hockenheim: buying, renting, manual valuation, and search requests.',
            ]
        );

        $servicesSections = [
            [
                'section_type' => 'services_hero',
                'title' => 'Services Page Header Hero',
                'sort_order' => 1,
                'is_active' => true,
                'content' => [
                    'badge' => 'Certified Brokerage Services',
                    'headline' => 'Complete Real Estate Solutions for the Rhein-Neckar Region.',
                    'subheadline' => 'Whether buying a home, selling an asset, or looking for certified market valuation, our boutique office provides personal guidance every step of the way.',
                    'background_image' => '/images/hero-main.png',
                ],
            ],
            [
                'section_type' => 'services_overview',
                'title' => 'Core Brokerage Service Categories',
                'sort_order' => 2,
                'is_active' => true,
                'content' => [
                    'badge' => 'What We Offer',
                    'headline' => 'Tailored Guidance For Every Situation',
                    'subheadline' => 'Select a service to start your customized application or explore current opportunities.',
                    'services' => [
                        [
                            'num' => '01',
                            'title' => 'Property Acquisition (Buy)',
                            'desc' => 'Verified residential villas, condominiums, and land plots with full documentation.',
                            'action' => 'View Listings',
                            'href' => '/properties?type=buy',
                        ],
                        [
                            'num' => '02',
                            'title' => 'Rental Brokerage (Rent)',
                            'desc' => 'High-quality apartments, family houses, and office spaces available for rent.',
                            'action' => 'Browse Rentals',
                            'href' => '/properties?type=rent',
                        ],
                        [
                            'num' => '03',
                            'title' => 'Personal Search Mandate',
                            'desc' => 'Cannot find what you seek? Submit your detailed criteria for off-market matching.',
                            'action' => 'Submit Criteria',
                            'href' => '/services/search-request',
                        ],
                        [
                            'num' => '04',
                            'title' => 'Certified Property Valuation',
                            'desc' => 'Detailed market analysis based on verified sales comparisons and construction metrics.',
                            'action' => 'Free Valuation',
                            'href' => '/services/valuation',
                        ],
                    ],
                ],
            ],
            [
                'section_type' => 'consultation_cta',
                'title' => 'Valuation & Advisory Call-to-Action',
                'sort_order' => 3,
                'is_active' => true,
                'content' => [
                    'badge' => 'Free Market Estimate',
                    'headline' => 'Know What Your Property Is Really Worth.',
                    'subheadline' => 'Take advantage of our 5-step automated valuation calculator or request an on-site inspection.',
                    'primary_cta_text' => 'Start Valuation',
                    'primary_cta_link' => '/services/valuation',
                    'secondary_cta_text' => 'Sell or Rent Out',
                    'secondary_cta_link' => '/services/sell-or-rent',
                ],
            ],
        ];

        foreach ($servicesSections as $sec) {
            PageSection::updateOrCreate(
                ['page_id' => $servicesPage->id, 'section_type' => $sec['section_type']],
                $sec
            );
        }

        // =========================================================================
        // 04. CONTACT US PAGE (`/contact` or slug: `contact`)
        // =========================================================================
        $contactPage = Page::updateOrCreate(
            ['slug' => 'contact'],
            [
                'title' => 'Contact Us — Nashwan & Partner Immobilien',
                'template' => 'contact',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 4,
                'meta_title' => 'Contact Us | Nashwan & Partner Immobilien',
                'meta_description' => 'Get in touch with our brokerage team in Hockenheim for viewing appointments, market valuations, and advisory.',
            ]
        );

        $contactSections = [
            [
                'section_type' => 'contact_hero',
                'title' => 'Contact Page Header',
                'sort_order' => 1,
                'is_active' => true,
                'content' => [
                    'badge' => 'Get in Touch',
                    'headline' => "Let’s Start a \nConversation.",
                    'subheadline' => 'Contact Nashwan & Partner Immobilien for property inquiries, available listings, and consultation requests.',
                ],
            ],
            [
                'section_type' => 'contact_location',
                'title' => 'Hockenheim Headquarters & Office Details',
                'sort_order' => 2,
                'is_active' => true,
                'content' => [
                    'headline' => 'Direct Contact & Office Visit',
                    'address' => 'Hinter Den Bergen 14A, 68766 Hockenheim',
                    'phone' => '+49 176 63262176',
                    'email' => 'info@nashwan-immobilien.de',
                    'hours' => 'Monday – Friday: 09:00 – 18:00 | Saturday: By Appointment',
                ],
            ],
        ];

        foreach ($contactSections as $sec) {
            PageSection::updateOrCreate(
                ['page_id' => $contactPage->id, 'section_type' => $sec['section_type']],
                $sec
            );
        }

        // =========================================================================
        // 05. IMPRESSUM / LEGAL PAGE (`/imprint` or slug: `imprint`)
        // =========================================================================
        $imprintPage = Page::updateOrCreate(
            ['slug' => 'imprint'],
            [
                'title' => 'Impressum — Legal Disclosure',
                'template' => 'legal',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 10,
                'meta_title' => 'Impressum | Nashwan & Partner Immobilien',
                'meta_description' => 'Legal disclosure according to § 5 TMG for Nashwan & Partner Immobilien.',
                'no_index' => true,
            ]
        );

        PageSection::updateOrCreate(
            ['page_id' => $imprintPage->id, 'section_type' => 'legal_content'],
            [
                'title' => 'Impressum Legal Disclosure (§ 5 TMG)',
                'sort_order' => 1,
                'is_active' => true,
                'content' => [
                    'headline' => 'Angaben gemäß § 5 TMG',
                    'body' => "Nashwan & Partner Immobilien\nHinter Den Bergen 14A\n68766 Hockenheim\nDeutschland\n\nVertreten durch:\nNashwan Darman\n\nKontakt:\nTelefon: +49 176 63262176\nE-Mail: info@nashwan-immobilien.de\n\nAufsichtsbehörde:\nErlaubnis nach § 34c Abs. 1 Gewerbeordnung (GewO) erteilt durch IHK Rhein-Neckar, L 1, 2, 68161 Mannheim.\n\nVerbraucherstreitbeilegung/Universalschlichtungsstelle:\nWir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.",
                ],
            ]
        );

        // =========================================================================
        // 06. PRIVACY POLICY PAGE (`/privacy` or slug: `privacy`)
        // =========================================================================
        $privacyPage = Page::updateOrCreate(
            ['slug' => 'privacy'],
            [
                'title' => 'Datenschutz — Privacy Policy',
                'template' => 'legal',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 11,
                'meta_title' => 'Datenschutzerklärung | Nashwan & Partner Immobilien',
                'meta_description' => 'Datenschutzerklärung and GDPR compliance information for website visitors.',
                'no_index' => true,
            ]
        );

        PageSection::updateOrCreate(
            ['page_id' => $privacyPage->id, 'section_type' => 'privacy_content'],
            [
                'title' => 'Datenschutzerklärung (DSGVO)',
                'sort_order' => 1,
                'is_active' => true,
                'content' => [
                    'headline' => 'Datenschutzerklärung auf einen Blick',
                    'body' => "1. Datenschutz auf einen Blick\nAllgemeine Hinweise: Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren personenbezogenen Daten passiert, wenn Sie diese Website besuchen.\n\n2. Datenerfassung auf dieser Website\nWer ist verantwortlich für die Datenerfassung auf dieser Website?\nDie Datenverarbeitung auf dieser Website erfolgt durch den Websitebetreiber: Nashwan & Partner Immobilien, Hinter Den Bergen 14A, 68766 Hockenheim.\n\nWie erfassen wir Ihre Daten?\nIhre Daten werden zum einen dadurch erhoben, dass Sie uns diese mitteilen (z. B. im Kontaktformular oder Bewertungsrechner).",
                ],
            ]
        );
    }
}
