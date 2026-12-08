import assert from 'node:assert/strict';
import test from 'node:test';
import { servicesFromState } from './fetch-services.mjs';

function catalogService({ id, name, price, duration, durationLabel, slug }) {
    return {
        id,
        name,
        price,
        priceLabel: `${price} kr`,
        duration,
        durationLabel,
        about: {
            slug,
            description: `${name} oförändrad.`,
            settings: {}
        }
    };
}

function state(categories, employeeServiceIds) {
    const all = {};
    for (const category of categories) {
        for (const service of category.services) all[String(service.id)] = service;
    }
    return {
        employees: {
            all: {
                315850: {
                    about: { name: 'Björn' },
                    services: employeeServiceIds
                }
            }
        },
        services: { all },
        serviceCategories: {
            all: Object.fromEntries(
                categories.map((category) => [
                    category.name,
                    {
                        name: category.name,
                        order: category.order,
                        active: true,
                        services: category.services.map((service) => service.id)
                    }
                ])
            )
        },
        ssrPlace: { id: 39252, about: { slug: 'neoskin' }, campaigns: [] }
    };
}

test('fetched services are sorted by numeric duration across categories', () => {
    const fokus = catalogService({
        id: 1,
        name: 'Klassisk Massage Fokus',
        price: 595,
        duration: 2400,
        durationLabel: '25 min',
        slug: 'fokus'
    });
    const dropIn = catalogService({
        id: 2,
        name: 'Drop in massage',
        price: 295,
        duration: 2100,
        durationLabel: '25 min',
        slug: 'drop-in'
    });
    const lyx = catalogService({
        id: 3,
        name: 'Klassisk Massage Lyx',
        price: 995,
        duration: 3900,
        durationLabel: '50 min',
        slug: 'lyx'
    });
    const extra = catalogService({
        id: 4,
        name: 'Klassisk Massage - Extra lång',
        price: 1195,
        duration: 5400,
        durationLabel: '75 min',
        slug: 'extra'
    });
    const quickFace = catalogService({
        id: 5,
        name: 'Kort ansikte',
        price: 450,
        duration: 1200,
        durationLabel: '20 min',
        slug: 'ansikte'
    });

    const data = servicesFromState(
        state(
            [
                { name: 'Massage', order: 1, services: [extra, lyx, fokus, dropIn] },
                { name: 'Ansikte', order: 2, services: [quickFace] }
            ],
            [4, 3, 1, 2, 5]
        )
    );

    assert.deepEqual(
        data.services.map((service) => [service.category, service.name, service.price, service.durationLabel]),
        [
            ['Ansikte', 'Kort ansikte', 450, '20 min'],
            ['Massage', 'Drop in massage', 295, '25 min'],
            ['Massage', 'Klassisk Massage Fokus', 595, '25 min'],
            ['Massage', 'Klassisk Massage Lyx', 995, '50 min'],
            ['Massage', 'Klassisk Massage - Extra lång', 1195, '75 min']
        ]
    );
    assert.equal(data.services[1].description, 'Drop in massage oförändrad.');
});
