<?php

namespace App\Console\Commands;

use App\Models\Page;
use App\Models\PageSection;
use Illuminate\Console\Command;

class PopulateCmsContent extends Command
{
    protected $signature = 'cms:populate-frontend-content';
    protected $description = 'Seed and synchronize all real Next.js frontend pages and sections into the CMS database';

    public function handle(): int
    {
        $this->info('Populating CMS pages and modular sections from Next.js frontend...');

        // 1. Home Page
        $home = Page::updateOrCreate(
            ['slug' => 'home'],
            [
                'title' => 'Home — Nashwan & Partner Immobilien',
                'template' => 'homepage',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 1,
                'meta_title' => 'Nashwan & Partner Immobilien | Exceptional Properties in Rhein-Neckar-Kreis',
                'meta_description' => 'Discover exceptional properties for sale and rent across the Rhein-Neckar-Kreis region. Personal brokerage with clear digital processes.',
                'canonical_url' => 'https://nashwan-immobilien.de',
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
                    'badge' => 'Featured Properties',
                    'headline' => 'Discover Exceptional Spaces.',
                    'body' => 'A curated selection of homes for sale and rent across the Rhein-Neckar-Kreis region.',
                    'primary_cta_text' => 'View All Properties',
                    'primary_cta_link' => '/properties',
                ],
            ],
            [
                'section_type' => 'property_types',
                'title' => 'Explore by Property Type',
                'sort_order' => 3,
                'is_active' => true,
                'content' => [
                    'badge' => 'Property Types',
                    'headline' => 'Explore by Category.',
                    'body' => 'From detached family villas to modern town apartments, discover our diverse portfolio.',
                ],
            ],
            [
                'section_type' => 'about_us',
                'title' => 'About Nashwan & Partner (Story & Mission)',
                'sort_order' => 4,
                'is_active' => true,
                'content' => [
                    'badge' => 'About Us',
                    'headline' => 'Personal Brokerage with Clear Processes.',
                    'body' => 'We combine regional market expertise in the Rhein-Neckar-Kreis with modern, transparent real estate processes. Whether you are selling your long-time family home or seeking your next residence, our dedicated team is at your side.',
                    'primary_cta_text' => 'Learn More About Us',
                    'primary_cta_link' => '/about',
                    'background_image' => '/images/about-office.png',
                ],
            ],
            [
                'section_type' => 'services',
                'title' => 'Our Core Brokerage Services',
                'sort_order' => 5,
                'is_active' => true,
                'content' => [
                    'badge' => 'Services',
                    'headline' => 'Comprehensive Real Estate Services.',
                    'body' => 'From professional valuation and marketing to contract negotiation and notary handover.',
                ],
            ],
            [
                'section_type' => 'how_it_works',
                'title' => 'Our 4-Step Process',
                'sort_order' => 6,
                'is_active' => true,
                'content' => [
                    'badge' => 'How It Works',
                    'headline' => 'A Transparent Path to Your Property Goal.',
                    'body' => '1. Consultation & Valuation  -> 2. Tailored Marketing  -> 3. Viewing Management  -> 4. Successful Closing.',
                ],
            ],
            [
                'section_type' => 'why_choose_us',
                'title' => 'Why Discerning Clients Choose Us (Dark Section)',
                'sort_order' => 7,
                'is_active' => true,
                'content' => [
                    'badge' => 'Why Choose Us',
                    'headline' => 'Local Roots, Modern Standards.',
                    'body' => 'Independent, certified, and committed to discretion and client satisfaction in every transaction.',
                ],
            ],
            [
                'section_type' => 'consultation_cta',
                'title' => 'Consultation Booking Banner',
                'sort_order' => 8,
                'is_active' => true,
                'content' => [
                    'badge' => 'Free Consultation',
                    'headline' => 'Ready to Discuss Your Property?',
                    'subheadline' => 'Schedule a personal, non-binding consultation with our certified real estate team.',
                    'primary_cta_text' => 'Book a Consultation',
                    'primary_cta_link' => '#consultation',
                ],
            ],
            [
                'section_type' => 'contact_location',
                'title' => 'Visit Us in Hockenheim (Contact & Office)',
                'sort_order' => 9,
                'is_active' => true,
                'content' => [
                    'badge' => 'Location & Contact',
                    'headline' => 'Visit Us in Hockenheim',
                    'address' => 'Hinter Den Bergen 14A, 68766 Hockenheim',
                    'phone' => '+49 176 63262176',
                    'email' => 'info@nashwan-immobilien.de',
                ],
            ],
        ];

        foreach ($homeSections as $sec) {
            PageSection::updateOrCreate(
                ['page_id' => $home->id, 'section_type' => $sec['section_type']],
                $sec
            );
        }

        // 2. About Page
        $about = Page::updateOrCreate(
            ['slug' => 'about'],
            [
                'title' => 'About Us — Nashwan & Partner Immobilien',
                'template' => 'default',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 2,
                'meta_title' => 'About Us | Nashwan & Partner Immobilien',
                'meta_description' => 'Learn more about our team, our philosophy, and our regional real estate services.',
                'canonical_url' => 'https://nashwan-immobilien.de/about',
            ]
        );

        $aboutSections = [
            [
                'section_type' => 'hero',
                'title' => 'About Header & Hero',
                'sort_order' => 1,
                'is_active' => true,
                'content' => [
                    'badge' => 'Our Identity',
                    'headline' => 'Regional Expertise. Personal Commitment.',
                    'subheadline' => 'At Nashwan & Partner, we combine in-depth market knowledge across the Rhein-Neckar region with contemporary digital services.',
                    'background_image' => '/images/about-office.png',
                ],
            ],
            [
                'section_type' => 'about_us',
                'title' => 'Our Story & Philosophy',
                'sort_order' => 2,
                'is_active' => true,
                'content' => [
                    'badge' => 'Philosophy',
                    'headline' => 'Trust Built on Transparency.',
                    'body' => 'Real estate decisions are significant life milestones. We accompany our clients from initial valuation to final handover with honesty, diligence, and precision.',
                ],
            ],
            [
                'section_type' => 'contact_location',
                'title' => 'Office Location',
                'sort_order' => 3,
                'is_active' => true,
                'content' => [
                    'headline' => 'Our Office in Hockenheim',
                    'address' => 'Hinter Den Bergen 14A, 68766 Hockenheim',
                    'phone' => '+49 176 63262176',
                    'email' => 'info@nashwan-immobilien.de',
                ],
            ],
        ];

        foreach ($aboutSections as $sec) {
            PageSection::updateOrCreate(
                ['page_id' => $about->id, 'section_type' => $sec['section_type']],
                $sec
            );
        }

        // 3. Contact Page
        $contact = Page::updateOrCreate(
            ['slug' => 'contact'],
            [
                'title' => 'Contact Us — Nashwan & Partner Immobilien',
                'template' => 'contact',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 3,
                'meta_title' => 'Contact Us | Nashwan & Partner Immobilien',
                'meta_description' => 'Reach our real estate advisors in Hockenheim by phone, email, or schedule a free consultation.',
                'canonical_url' => 'https://nashwan-immobilien.de/contact',
            ]
        );

        $contactSections = [
            [
                'section_type' => 'hero',
                'title' => 'Contact Header',
                'sort_order' => 1,
                'is_active' => true,
                'content' => [
                    'badge' => 'Get in Touch',
                    'headline' => 'We Are Here for You.',
                    'subheadline' => 'Do you have questions about buying, selling, or renting? Speak directly with our team.',
                ],
            ],
            [
                'section_type' => 'contact_location',
                'title' => 'Contact Details & Office Hours',
                'sort_order' => 2,
                'is_active' => true,
                'content' => [
                    'headline' => 'Nashwan & Partner Office',
                    'address' => 'Hinter Den Bergen 14A, 68766 Hockenheim',
                    'phone' => '+49 176 63262176',
                    'email' => 'info@nashwan-immobilien.de',
                    'body' => 'Monday – Friday: 09:00 – 18:00 | Saturday: By Appointment',
                ],
            ],
        ];

        foreach ($contactSections as $sec) {
            PageSection::updateOrCreate(
                ['page_id' => $contact->id, 'section_type' => $sec['section_type']],
                $sec
            );
        }

        // 4. Imprint Page
        $imprint = Page::updateOrCreate(
            ['slug' => 'imprint'],
            [
                'title' => 'Impressum — Legal Disclosure',
                'template' => 'legal',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 10,
                'meta_title' => 'Impressum | Nashwan & Partner Immobilien',
                'meta_description' => 'Legal disclosure according to § 5 TMG.',
                'canonical_url' => 'https://nashwan-immobilien.de/impressum',
            ]
        );

        PageSection::updateOrCreate(
            ['page_id' => $imprint->id, 'section_type' => 'legal_content'],
            [
                'title' => 'Legal Notice & Licensing (§ 5 TMG)',
                'sort_order' => 1,
                'is_active' => true,
                'content' => [
                    'headline' => 'Impressum',
                    'body' => "Nashwan & Partner Immobilien\nHinter Den Bergen 14A, 68766 Hockenheim\n\nRepresented by: Owner Nashwan\nTelephone: +49 176 63262176\nEmail: info@nashwan-immobilien.de\n\nRegulatory Authority: IHK Rhein-Neckar, L 1, 2, 68161 Mannheim\nPermit according to § 34c Abs. 1 GewO.",
                ],
            ]
        );

        // 5. Privacy Page
        $privacy = Page::updateOrCreate(
            ['slug' => 'privacy'],
            [
                'title' => 'Datenschutz — Privacy Policy',
                'template' => 'legal',
                'status' => 'published',
                'published_at' => now(),
                'sort_order' => 11,
                'meta_title' => 'Datenschutzerklärung | Nashwan & Partner Immobilien',
                'meta_description' => 'Data privacy policy and GDPR compliance statement.',
                'canonical_url' => 'https://nashwan-immobilien.de/privacy',
            ]
        );

        PageSection::updateOrCreate(
            ['page_id' => $privacy->id, 'section_type' => 'legal_content'],
            [
                'title' => 'GDPR Data Privacy Policy',
                'sort_order' => 1,
                'is_active' => true,
                'content' => [
                    'headline' => 'Datenschutzerklärung (Privacy Policy)',
                    'body' => "We take the protection of your personal data very seriously. We treat your personal data confidentially and in accordance with the statutory data protection regulations (GDPR / DSGVO) as well as this privacy statement.\n\nData Controller:\nNashwan & Partner Immobilien\nHinter Den Bergen 14A, 68766 Hockenheim\nEmail: info@nashwan-immobilien.de",
                ],
            ]
        );

        $this->info('CMS content population complete: Home (9 sections), About (3 sections), Contact (2 sections), Imprint, Privacy.');
        return Command::SUCCESS;
    }
}
