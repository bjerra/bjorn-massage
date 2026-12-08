/**
 * Shared treatment order for the homepage list and the Bokadirekt snapshot.
 *
 * The page shows one list, so every treatment is sorted together: shortest
 * duration first. The same duration is ordered by ordinary price, lowest
 * first. A remaining tie keeps the previous relative order, which leaves
 * treatments from the same Bokadirekt category next to each other when their
 * duration and price match.
 */

function numeric(value) {
    const number = Number(String(value).replace(',', '.'));
    return Number.isFinite(number) ? number : null;
}

/** Minutes shown to visitors, parsed from the duration label, then from seconds. */
export function durationMinutes(service) {
    const label = service?.durationLabel;
    if (typeof label === 'number' && Number.isFinite(label)) return label;

    const text = String(label ?? '')
        .replace(/[\u00a0\u202f]/g, ' ')
        .trim();
    if (text) {
        const hours = text.match(/(\d+(?:[.,]\d+)?)\s*(?:timmar|timme|tim|h)\b/i);
        const minutes = text.match(/(\d+(?:[.,]\d+)?)\s*(?:minuter|minut|min|m)\b/i);
        let total = 0;
        let found = false;
        if (hours) {
            const value = numeric(hours[1]);
            if (value != null) {
                total += value * 60;
                found = true;
            }
        }
        if (minutes) {
            const value = numeric(minutes[1]);
            if (value != null) {
                total += value;
                found = true;
            }
        }
        if (found && Number.isFinite(total)) return total;
        const bare = text.match(/(\d+(?:[.,]\d+)?)/);
        if (bare) {
            const value = numeric(bare[1]);
            if (value != null) return value;
        }
    }

    const seconds = finiteNumber(service?.durationSeconds ?? service?.duration);
    if (seconds != null) return seconds / 60;
    return Number.POSITIVE_INFINITY;
}

function finiteNumber(value) {
    if (typeof value === 'number') return Number.isFinite(value) ? value : null;
    if (typeof value !== 'string') return null;
    const text = value.replace(/[\u00a0\u202f\s]/g, '').replace(',', '.');
    if (!text) return null;
    const number = Number(text);
    return Number.isFinite(number) ? number : null;
}

/** Ordinary price as a number. Campaign prices do not change the order. */
export function servicePrice(service) {
    const price = finiteNumber(service?.price);
    if (price != null) return price;

    const label = String(service?.priceLabel ?? '').replace(/[\u00a0\u202f\s]/g, '');
    const match = label.match(/(\d+(?:[.,]\d+)?)/);
    if (match) {
        const value = numeric(match[1]);
        if (value != null) return value;
    }
    return Number.POSITIVE_INFINITY;
}

export function sortServices(services) {
    if (!Array.isArray(services)) return [];

    return services
        .map((service, index) => ({ service, index }))
        .sort((a, b) => {
            const byDuration = durationMinutes(a.service) - durationMinutes(b.service);
            if (byDuration !== 0) return byDuration;
            const byPrice = servicePrice(a.service) - servicePrice(b.service);
            if (byPrice !== 0) return byPrice;
            return a.index - b.index;
        })
        .map((item) => item.service);
}
