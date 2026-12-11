import { expect, test } from '@playwright/test';
import {
    clearRecentViews,
    pruneRecentViews,
    readRecentViews,
    recordRecentView,
    removeRecentView,
} from '../src/utility/recentViews';

class MemoryStorage {
    private readonly map = new Map<string, string>();

    getItem(key: string): string | null {
        return this.map.get(key) ?? null;
    }

    setItem(key: string, value: string): void {
        this.map.set(key, value);
    }

    removeItem(key: string): void {
        this.map.delete(key);
    }
}

const product = (n: number) => ({ id: `p${n}`, title: `Product ${n}` });

test.beforeEach(() => {
    (globalThis as Record<string, unknown>).localStorage = new MemoryStorage();
});

test.describe('recentViews storage logic', () => {
    test('caps the list at 12 and trims the oldest entry', () => {
        for (let n = 1; n <= 13; n++) recordRecentView(product(n));
        const entries = readRecentViews();
        expect(entries).toHaveLength(12);
        expect(entries[0]?.id).toBe('p13');
        expect(entries.at(-1)?.id).toBe('p2');
        expect(entries.some(entry => entry.id === 'p1')).toBe(false);
    });

    test('revisiting a product moves it to the front without duplicating', () => {
        recordRecentView(product(1));
        recordRecentView(product(2));
        recordRecentView(product(1));
        expect(readRecentViews().map(entry => entry.id)).toEqual(['p1', 'p2']);
    });

    test('lists are isolated per user and for guests', () => {
        recordRecentView(product(1));
        recordRecentView(product(2), 'user-1');
        expect(readRecentViews().map(entry => entry.id)).toEqual(['p1']);
        expect(readRecentViews('user-1').map(entry => entry.id)).toEqual(['p2']);
    });

    test('remove, prune and clear behave as expected', () => {
        recordRecentView(product(1));
        recordRecentView(product(2));
        recordRecentView(product(3));

        expect(removeRecentView('p2').map(entry => entry.id)).toEqual(['p3', 'p1']);

        const { remaining, removed } = pruneRecentViews(new Set(['p3']));
        expect(remaining.map(entry => entry.id)).toEqual(['p3']);
        expect(removed.map(entry => entry.id)).toEqual(['p1']);

        expect(clearRecentViews()).toEqual([]);
        expect(readRecentViews()).toEqual([]);
    });
});