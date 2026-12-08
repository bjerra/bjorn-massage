import { paintLists } from './rom-catalog.ts';

const MUSCLE_ID = /^[\w-]+$/;

/** The shared selection. An old `#muscle=` or `#muskel=` hash wins over `?muskel=`. */
export function muscleIdFromUrl(search: string, hash: string): string {
    const params = new URLSearchParams(search);
    const hashParams = new URLSearchParams((hash || '').replace(/^#/, ''));
    const fromHash = hashParams.get('muscle') || hashParams.get('muskel') || '';
    const id = fromHash || params.get('muskel') || '';
    return MUSCLE_ID.test(id) ? id : '';
}

/** True when this muscle is named for the movement, including a wrist group drawn as one shape. */
export function muscleBelongsToMovement(
    movement: { primeMovers: string[]; synergists: string[] } | null,
    id: string
): boolean {
    if (!movement || !id) return false;
    const parts = paintLists(movement.primeMovers, movement.synergists);
    return (
        parts.listPrime.includes(id) ||
        parts.listSyn.includes(id) ||
        parts.primePaint.includes(id) ||
        parts.synPaint.includes(id)
    );
}
