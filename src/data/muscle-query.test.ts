import assert from 'node:assert/strict';
import { test } from 'node:test';
import { muscleBelongsToMovement, muscleIdFromUrl } from './muscle-query.ts';

test('query selects the muscle', () => {
    assert.equal(muscleIdFromUrl('?muskel=deltoideus', ''), 'deltoideus');
});

test('an old #muscle= hash is accepted and wins over the query', () => {
    assert.equal(muscleIdFromUrl('?muskel=soleus', '#muscle=deltoideus'), 'deltoideus');
});

test('an old #muskel= hash is accepted', () => {
    assert.equal(muscleIdFromUrl('', '#muskel=biceps_brachii'), 'biceps_brachii');
});

test('a movement hash can sit beside the muscle hash', () => {
    assert.equal(muscleIdFromUrl('', '#movement=Shoulder.Abduction&muscle=deltoideus'), 'deltoideus');
});

test('junk is ignored', () => {
    assert.equal(muscleIdFromUrl('?muskel=drop%20table', ''), '');
});

const abduction = { primeMovers: ['deltoideus', 'supraspinatus'], synergists: ['trapezius_desc'] };

test('a muscle in the movement is highlighted', () => {
    assert.equal(muscleBelongsToMovement(abduction, 'deltoideus'), true);
    assert.equal(muscleBelongsToMovement(abduction, 'trapezius_desc'), true);
});

test('a muscle outside the movement is not highlighted', () => {
    assert.equal(muscleBelongsToMovement(abduction, 'soleus'), false);
    assert.equal(muscleBelongsToMovement(null, 'deltoideus'), false);
});

test('a wrist shape belongs when one of its muscles is listed', () => {
    const flexion = { primeMovers: ['flexor_carpi_radialis'], synergists: [] };
    assert.equal(muscleBelongsToMovement(flexion, 'flexor_carpi_radialis'), true);
    assert.equal(muscleBelongsToMovement(flexion, 'forearm_flexors'), true);
});
