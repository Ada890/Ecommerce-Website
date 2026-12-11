import type { ReactNode } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { cn } from '@/utility/cn';

export interface PaginationProps {
    page: number;
    pageSize: number;
    pageCount: number;
    total: number;
    rangeStart: number;
    rangeEnd: number;
    setPage: (page: number) => void;
    setPageSize: (size: number) => void;
    /** Plural noun used in the summary, e.g. "products". */
    itemLabel?: string;
    pageSizeOptions?: readonly number[];
    className?: string;
    /** Optional extra controls rendered on the right (e.g. a live count). */
    children?: ReactNode;
}

const DEFAULT_SIZES = [20, 50, 100] as const;

/**
 * Table/list footer: “Showing 1–20 of 59”, a 20/50/100 page-size select and
 * previous/next buttons. Keyboard friendly and disabled at the edges.
 */
export function Pagination({
    page,
    pageSize,
    pageCount,
    total,
    rangeStart,
    rangeEnd,
    setPage,
    setPageSize,
    itemLabel = 'items',
    pageSizeOptions = DEFAULT_SIZES,
    className,
    children,
}: PaginationProps) {
    // No next/previous navigation is needed when every item fits on one page
    // (for example, 20 or fewer products with the default page size).
    if (total <= pageSize) return null;

    const atStart = page <= 1;
    const atEnd = page >= pageCount;

    return (
        <nav
            aria-label="Pagination"
            className={cn(
                'flex flex-col gap-3 border-t border-line px-4 py-3 text-sm text-content-muted sm:flex-row sm:items-center sm:justify-between',
                className,
            )}
        >
            <p className="tabular-nums">
                Showing{' '}
                <span className="font-semibold text-content-strong">
                    {rangeStart}–{rangeEnd}
                </span>{' '}
                of <span className="font-semibold text-content-strong">{total}</span> {itemLabel}
            </p>

            <div className="flex flex-wrap items-center gap-2">
                {children}

                <label className="flex items-center gap-1.5 text-xs">
                    <span className="text-content-muted">Rows</span>
                    <select
                        value={pageSize}
                        onChange={event => setPageSize(Number(event.target.value))}
                        aria-label="Rows per page"
                        className="h-8 rounded-lg border border-line bg-surface-raised px-2 text-sm font-medium text-content-strong shadow-sm focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
                    >
                        {pageSizeOptions.map(size => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>
                </label>

                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={() => setPage(page - 1)}
                        disabled={atStart}
                        aria-label="Previous page"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-raised text-content transition-colors hover:bg-surface-alt disabled:pointer-events-none disabled:opacity-40"
                    >
                        <FiChevronLeft aria-hidden />
                    </button>
                    <span className="px-1 text-xs font-medium tabular-nums text-content-muted">
                        Page {page} of {pageCount}
                    </span>
                    <button
                        type="button"
                        onClick={() => setPage(page + 1)}
                        disabled={atEnd}
                        aria-label="Next page"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-raised text-content transition-colors hover:bg-surface-alt disabled:pointer-events-none disabled:opacity-40"
                    >
                        <FiChevronRight aria-hidden />
                    </button>
                </div>
            </div>
        </nav>
    );
}