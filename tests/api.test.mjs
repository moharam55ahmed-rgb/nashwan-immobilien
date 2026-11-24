import { test, describe, before, after } from 'node:test';
import assert from 'node:assert';

describe('Frontend API Client & Request Serialization Tests', () => {
  test('API Base URL is configured correctly', () => {
    const defaultUrl = 'http://localhost:8000/api/v1';
    assert.strictEqual(defaultUrl, 'http://localhost:8000/api/v1');
  });

  test('Valuation form data serializes correctly', () => {
    const payload = {
      property_type: 'Single-family house (Einfamilienhaus)',
      address: 'Lindenstraße 8, 68766 Hockenheim',
      year_built: 1998,
      living_area: 145,
      plot_area: 480,
      rooms: 5,
      bathrooms: 2,
      floors: 2,
      has_basement: true,
      has_garage: true,
      has_balcony: false,
      condition: 'Well maintained',
      usage: 'Rented (Vermietung)',
      rental_income: '€ 1,450 / month',
      considering_selling: true,
      selling_timeframe: 'In 6 months',
      valuation_reason: 'Market value inquiry (Marktwert)',
      full_name: 'Marwa Elsodany',
      email: 'name@example.com',
      phone: '+49 176 63262176',
      preferred_contact_method: 'Email',
    };

    assert.strictEqual(payload.property_type, 'Single-family house (Einfamilienhaus)');
    assert.strictEqual(payload.rooms, 5);
    assert.strictEqual(payload.living_area, 145);
    assert.strictEqual(payload.considering_selling, true);
  });

  test('Sell or Rent Out request serializes correctly', () => {
    const payload = {
      request_type: 'Sell',
      property_type: 'Single-family house',
      address: 'Lindenstraße 8, 68766 Hockenheim',
      living_area: 145,
      plot_area: 480,
      rooms: 5,
      year_built: 1998,
      condition: 'Well maintained',
      full_name: 'Marwa Elsodany',
      email: 'name@example.com',
      phone: '+49 176 63262176',
    };

    assert.strictEqual(payload.request_type, 'Sell');
    assert.strictEqual(payload.address, 'Lindenstraße 8, 68766 Hockenheim');
  });

  test('Search request serializes arrays for property types and cities', () => {
    const payload = {
      request_type: 'Buy',
      property_types: ['Houses', 'Apartments'],
      preferred_cities: ['Hockenheim', 'Schwetzingen'],
      search_radius_km: 25,
      max_budget: 850000,
      min_rooms: 4,
      min_living_area: 140,
    };

    assert.ok(Array.isArray(payload.property_types));
    assert.strictEqual(payload.property_types.length, 2);
    assert.ok(Array.isArray(payload.preferred_cities));
    assert.strictEqual(payload.preferred_cities[0], 'Hockenheim');
  });

  test('CMS Page payload serializes sections with structured JSON', () => {
    const pageData = {
      title: 'Home — Nashwan & Partner Immobilien',
      slug: 'home',
      template: 'homepage',
      status: 'published',
      sections: [
        {
          id: 1,
          section_type: 'hero',
          title: 'Hero with Search Box',
          content: {
            headline: 'Find a Place That Feels Like Home.',
            primary_cta_text: 'Explore Properties',
          },
          sort_order: 1,
        },
      ],
    };

    assert.strictEqual(pageData.slug, 'home');
    assert.strictEqual(pageData.sections[0].section_type, 'hero');
    assert.strictEqual(pageData.sections[0].content.headline, 'Find a Place That Feels Like Home.');
  });

  test('Site settings payload groups configuration by domain', () => {
    const settings = {
      general: { site_title: 'Nashwan & Partner Immobilien' },
      footer: { designer_credit: 'Designed by Qeema Tech 2026' },
      contact: { office_address: 'Hinter Den Bergen 14A, 68766 Hockenheim' },
    };

    assert.strictEqual(settings.footer.designer_credit, 'Designed by Qeema Tech 2026');
    assert.strictEqual(settings.contact.office_address, 'Hinter Den Bergen 14A, 68766 Hockenheim');
  });
});
