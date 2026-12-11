import type { Product, RecentViewEntry } from '@/types/type';

export const RECENT_VIEWS_LIMIT = 12;

const EVENT_NAME = 'navbharat:recent-views-changed';

export interface RecentViewsChangedDetail {
    /** Storage owner: a Firebase uid, or null for the guest list. */
    uid: string | null;
}

function storageKey(uid?: string | null): string {
    return `navbharat:recentViews:${uid ?? 'guest'}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === 'object';
}

function dispatchChange(uid?: string | null): void {
    try {
        window.dispatchEvent(
            new CustomEvent<RecentViewsChangedDetail>(EVENT_NAME, {
                detail: { uid: uid ?? null },
            }),
        );
    } catch {
        // Storage events still cover other tabs if CustomEvent is unavailable.
    }
}

/** Newest-first, de-duplicated and capped — the single ordering invariant. */
function normalize(entries: readonly RecentViewEntry[]): RecentViewEntry[] {
    const seen = new Set<string>();
    return entries
        .filter(entry => entry.id)
        .toSorted((a, b) => b.viewedAt - a.viewedAt)
        .filter(entry => {
            if (seen.has(entry.id)) return false;
            seen.add(entry.id);
            return true;
        })
        .slice(0, RECENT_VIEWS_LIMIT);
}

function parseEntry(value: unknown): RecentViewEntry | null {
    if (typeof value === 'string' && value) {
        return { id: value, viewedAt: 0 };
    }
    if (!isRecord(value) || typeof value.id !== 'string' || !value.id) return null;
    return {
        id: value.id,
        title: typeof value.title === 'string' ? value.title : undefined,
        viewedAt: typeof value.viewedAt === 'number' && Number.isFinite(value.viewedAt) ? value.viewedAt : 0,
    };
}

const snapshotCache = new Map<string, { raw: string | null; entries: RecentViewEntry[] }>();

export function readRecentViews(uid?: string | null): RecentViewEntry[] {
    const key = storageKey(uid);
    try {
        const raw = localStorage.getItem(key);
        const cached = snapshotCache.get(key);
        if (cached && cached.raw === raw) return cached.entries;

        let entries: RecentViewEntry[] = [];
        if (raw) {
            const parsed: unknown = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                entries = normalize(parsed.flatMap(entry => {
                    const parsedEntry = parseEntry(entry);
                    return parsedEntry ? [parsedEntry] : [];
                }));
            }
        }
        snapshotCache.set(key, { raw, entries });
        return entries;
    } catch {
        return [];
    }
}

function writeRecentViews(entries: readonly RecentViewEntry[], uid?: string | null): RecentViewEntry[] {
    const normalized = normalize(entries);
    try {
        localStorage.setItem(storageKey(uid), JSON.stringify(normalized));
    } catch {
        // Private-mode/quota failures should never break product browsing.
    }
    dispatchChange(uid);
    return normalized;
}

/** Records a detail-page view: moves the product to the front and trims to 12. */
export function recordRecentView(
    product: Pick<Product, 'id' | 'title'>,
    uid?: string | null,
): RecentViewEntry[] {
    if (!product.id) return readRecentViews(uid);
    const entry: RecentViewEntry = {
        id: product.id,
        title: product.title,
        viewedAt: Date.now(),
    };
    return writeRecentViews(
        [entry, ...readRecentViews(uid).filter(item => item.id !== product.id)],
        uid,
    );
}

export function removeRecentView(id: string, uid?: string | null): RecentViewEntry[] {
    return writeRecentViews(readRecentViews(uid).filter(entry => entry.id !== id), uid);
}

export function clearRecentViews(uid?: string | null): RecentViewEntry[] {
    return writeRecentViews([], uid);
}

/**
 * Drops entries whose product no longer exists in the catalogue (e.g. deleted
 * by an admin). Callers only invoke this after a successful catalogue load so a
 * network failure can never wipe a user's history.
 */
export function pruneRecentViews(
    validProductIds: ReadonlySet<string>,
    uid?: string | null,
): { remaining: RecentViewEntry[]; removed: RecentViewEntry[] } {
    const current = readRecentViews(uid);
    const removed = current.filter(entry => !validProductIds.has(entry.id));
    if (removed.length === 0) return { remaining: current, removed };
    return {
        remaining: writeRecentViews(current.filter(entry => validProductIds.has(entry.id)), uid),
        removed,
    };
}

/** Same-tab CustomEvent + cross-tab `storage` event subscription. */
export function subscribeRecentViews(
    uid: string | null,
    listener: (entries: RecentViewEntry[]) => void,
): () => void {
    const onStorage = (event: StorageEvent) => {
        if (event.key === storageKey(uid)) listener(readRecentViews(uid));
    };
    const onCustom = (event: Event) => {
        const detail = (event as CustomEvent<RecentViewsChangedDetail>).detail;
        if ((detail?.uid ?? null) === uid) listener(readRecentViews(uid));
    };

    window.addEventListener('storage', onStorage);
    window.addEventListener(EVENT_NAME, onCustom);
    return () => {
        window.removeEventListener('storage', onStorage);
        window.removeEventListener(EVENT_NAME, onCustom);
    };
}