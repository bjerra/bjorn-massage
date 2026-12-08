import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { durationMinutes, servicePrice, sortServices } from './sort-services.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function service(overrides) {
    return {
        name: 'Behandling',
        price: 500,
        priceLabel: '500 kr',
        durationSeconds: 3000,
        durationLabel: '50 min',
        category: 'Massage',
        ...overrides
    };
}

test('parses duration labels as minutes, including non-breaking spaces', () => {
    assert.equal(durationMinutes(service({ durationLabel: '25\u00a0min', durationSeconds: 2400 })), 25);
    assert.equal(durationMinutes(service({ durationLabel: '100 min', durationSeconds: 1 })), 100);
    assert.equal(durationMinutes(service({ durationLabel: '9 min' })), 9);
    assert.equal(durationMinutes(service({ durationLabel: '1 tim 15 min' })), 75);
    assert.equal(durationMinutes(service({ durationLabel: '1,5 tim' })), 90);
    assert.equal(durationMinutes(service({ durationLabel: '', durationSeconds: '1800' })), 30);
    assert.equal(durationMinutes(service({ durationLabel: 40, durationSeconds: 9999 })), 40);
});

test('parses an ordinary price and ignores a campaign price', () => {
    assert.equal(servicePrice(service({ price: 1195, priceLabel: '1\u00a0195\u00a0kr' })), 1195);
    assert.equal(
        servicePrice(service({ price: '', priceLabel: '1\u00a0195\u00a0kr', campaign: { price: 837 } })),
        1195
    );
});

test('sorts the whole list shortest first, then by price', () => {
    const long = service({ name: 'Lång', durationLabel: '75 min', price: 100, category: 'Massage' });
    const shortDear = service({ name: 'Kort dyr', durationLabel: '25 min', price: 595, category: 'Massage' });
    const shortCheap = service({ name: 'Kort billig', durationLabel: '25\u00a0min', price: 295, category: 'Massage' });
    const otherShort = service({ name: 'Ansikte', durationLabel: '10 min', price: 400, category: 'Ansikte' });
    const otherLong = service({ name: 'Ansikte lång', durationLabel: '40 min', price: 100, category: 'Ansikte' });

    const sorted = sortServices([long, otherLong, shortDear, otherShort, shortCheap]);
    assert.deepEqual(
        sorted.map((item) => item.name),
        ['Ansikte', 'Kort billig', 'Kort dyr', 'Ansikte lång', 'Lång']
    );
});

test('the same duration and price keeps the earlier category together', () => {
    const sorted = sortServices([
        service({ name: 'Massage A', durationLabel: '50 min', price: 995, category: 'Massage' }),
        service({ name: 'Epassi A', durationLabel: '50 min', price: 995, category: 'Epassi Friskvård' }),
        service({ name: 'Kort', durationLabel: '25 min', price: 295, category: 'Massage' })
    ]);
    assert.deepEqual(
        sorted.map((item) => item.name),
        ['Kort', 'Massage A', 'Epassi A']
    );
});

test('string durations do not sort lexicographically', () => {
    const sorted = sortServices([
        service({ name: 'Hundra', durationLabel: '100 min', price: 1 }),
        service({ name: 'Tjugofem', durationLabel: '25 min', price: 9 }),
        service({ name: 'Nio', durationLabel: '9 min', price: 9 })
    ]);
    assert.deepEqual(
        sorted.map((item) => item.name),
        ['Nio', 'Tjugofem', 'Hundra']
    );
});

test('does not change names, prices, or text, and does not reorder the input array', () => {
    const input = [
        service({ name: 'B', durationLabel: '50 min', summary: 'Oförändrad' }),
        service({ name: 'A', durationLabel: '25 min', price: 100 })
    ];
    const sorted = sortServices(input);
    assert.equal(sorted[0], input[1]);
    assert.equal(sorted[1].summary, 'Oförändrad');
    assert.deepEqual(
        input.map((item) => item.name),
        ['B', 'A']
    );
});

test('the committed treatment list is already in that order', () => {
    const data = JSON.parse(fs.readFileSync(path.join(root, 'src/data/services.json'), 'utf8'));
    assert.deepEqual(
        data.services.map((item) => item.id),
        sortServices(data.services).map((item) => item.id)
    );
    assert.deepEqual(
        [...new Set(data.services.map((item) => item.category))],
        ['Massage']
    );
});
