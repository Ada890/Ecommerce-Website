import { useMemo, useState } from 'react';

export interface PaginationResult<T> {
    /** Items on the current page. */
    pageItems: T[];
    page: number;
    pageSize: number;
    pageCount: number;
    total: number;
    /** 1-based index of the first item on this page. */
    rangeStart: number;
    rangeEnd: number;
    setPage: (page: number) => void;
    setPageSize: (size: number) => void;
}

/**
 * Client-side pagination for lists already held in memory. The page is clamped
 * when the data shrinks, so filters can never leave the table on a blank page.
 */
export function usePagination<T>(items: readonly T[], initialPageSize = 20): PaginationResult<T> {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(initialPageSize);

    const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
    const currentPage = Math.min(page, pageCount);

    const pageItems = useMemo(
        () => items.slice((currentPage - 1) * pageSize, currentPage * pageSize),
        [items, currentPage, pageSize],
    );

    const rangeStart = items.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const rangeEnd = Math.min(items.length, currentPage * pageSize);

    return {
        pageItems,
        page: currentPage,
        pageSize,
        pageCount,
        total: items.length,
        rangeStart,
        rangeEnd,
        setPage,
        setPageSize: size => {
            setPageSize(size);
            setPage(1);
        },
    };
}