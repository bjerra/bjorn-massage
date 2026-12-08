type Sel = { type: string; id: string };
type MapRoot = HTMLElement & { __bodymap?: { sel: Sel | null } };

/** Keep `?muskel=` in step with the figure. Runs during the map's change event, before it writes history. */
export function bindMuscleQuery(root: MapRoot | null) {
    if (!root) return;
    root.addEventListener('bodymap-change', () => {
        const sel = root.__bodymap?.sel;
        const id = sel?.type === 'muscle' ? sel.id : '';
        const params = new URLSearchParams(location.search);
        if (id) params.set('muskel', id);
        else params.delete('muskel');
        const query = params.toString();
        const next = location.pathname + (query ? '?' + query : '') + location.hash;
        const current = location.pathname + location.search + location.hash;
        if (next !== current) history.replaceState(history.state, '', next);
    });
}
