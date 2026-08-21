import { useEffect } from 'react';

/**
 * Sets document title + meta description per page.
 * Lightweight SPA alternative to react-helmet; keeps crawlers that execute
 * JS (Google) and users on accurate titles.
 */
export function usePageMeta(title: string, description?: string): void {
    useEffect(() => {
        const prevTitle = document.title;
        document.title = title;

        const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
        const prevDesc = meta?.content ?? null;

        if (description && meta) {
            meta.content = description;
        }

        return () => {
            document.title = prevTitle;
            if (meta && prevDesc !== null) {
                meta.content = prevDesc;
            }
        };
    }, [title, description]);
}
