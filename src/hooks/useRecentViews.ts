import { useCallback, useSyncExternalStore } from 'react';
import type { RecentViewEntry } from '@/types/type';
import {
    clearRecentViews,
    readRecentViews,
    removeRecentView,
    subscribeRecentViews,
} from '@/utility/recentViews';

export interface RecentViewsState {
    entries: RecentViewEntry[];
    removeEntry: (id: string) => void;
    clearEntries: () => void;
}

/**
 * Live view of one owner's recent-views list (uid, or the guest list when
 * signed out). Backed by localStorage via useSyncExternalStore, so updates
 * from the detail page, other tabs, and catalogue pruning all flow through.
 */
export function useRecentViews(uid: string | null): RecentViewsState {
    const subscribe = useCallback(
        (onStoreChange: () => void) =>
            subscribeRecentViews(uid, () => onStoreChange()),
        [uid],
    );
    const getSnapshot = useCallback(() => readRecentViews(uid), [uid]);

    const entries = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

    const removeEntry = useCallback(
        (id: string) => {
            removeRecentView(id, uid);
        },
        [uid],
    );

    const clearEntries = useCallback(() => {
        clearRecentViews(uid);
    }, [uid]);

    return { entries, removeEntry, clearEntries };
}