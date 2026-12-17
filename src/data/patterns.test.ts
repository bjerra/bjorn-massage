import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PATTERNS } from './patterns.ts';

const catalog = JSON.parse(
    readFileSync(new URL('../../public/movements/data.json', import.meta.url), 'utf8')
) as { muscles: Array<{ id: string }> };
const exercises = JSON.parse(
    readFileSync(new URL('../../public/exercises/index.json', import.meta.url), 'utf8')
) as { exercises: Array<{ id: string; muscleIds: string[] }> };

const muscleIds = new Set(catalog.muscles.map((muscle) => muscle.id));
const exerciseById = new Map(exercises.exercises.map((exercise) => [exercise.id, exercise]));
const banned = ['bota', 'fixa', 'rätta hållningen', 'lindra', 'ingen undersökning', 'behandlingsplan'];

test('every pattern muscle exists in the catalog', () => {
    for (const pattern of PATTERNS) {
        for (const id of [...pattern.tight, ...pattern.weak]) {
            assert.equal(muscleIds.has(id), true, `${pattern.id} names unknown muscle ${id}`);
        }
    }
});

test('every listed exercise exists and is tagged to the muscle the link uses', () => {
    for (const pattern of PATTERNS) {
        const named = new Set([...pattern.tight, ...pattern.weak]);
        for (const item of pattern.exercises) {
            const exercise = exerciseById.get(item.id);
            assert.ok(exercise, `${pattern.id} names unknown exercise ${item.id}`);
            assert.equal(named.has(item.muscleId), true, `${item.id} opens a muscle outside ${pattern.id}`);
            assert.equal(
                exercise.muscleIds.includes(item.muscleId),
                true,
                `${item.id} is not tagged ${item.muscleId}`
            );
        }
    }
});

test('the pattern copy stays descriptive', () => {
    const blob = PATTERNS.map((pattern) => `${pattern.title} ${pattern.text}`).join('\n').toLowerCase();
    for (const word of banned) {
        assert.equal(blob.includes(word), false, word);
    }
});
