import type { CartEntry } from '@/types/type';

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === 'object';
}

/**
 * Single runtime parser for every persisted cart shape (Firestore user docs,
 * legacy localStorage entries). Use this instead of casting raw `any` values.
 */
export function toCartEntries(raw: unknown): CartEntry[] {
    if (!Array.isArray(raw)) return [];

    const entries: CartEntry[] = [];
    for (const item of raw) {
        if (!isRecord(item)) continue;

        const productId = typeof item.productId === 'string' ? item.productId : '';
        const quantity = Number(item.quantity ?? 0);
        if (!productId || !Number.isFinite(quantity) || quantity <= 0) continue;

        const entry: CartEntry = { productId, quantity };
        if (typeof item.size === 'string' && item.size) entry.size = item.size;
        if (typeof item.type === 'string' && item.type) entry.type = item.type;
        entries.push(entry);
    }
    return entries;
}