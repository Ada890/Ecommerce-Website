import { useEffect } from 'react';
import { DEFAULT_OG_IMAGE, SITE_NAME, absoluteUrl } from '@/utility/seo';

export interface PageMetaOptions {
    /** Root-relative path used for the canonical URL. Defaults to the current path. */
    canonicalPath?: string;
    /** Social share image, absolute or root-relative. */
    image?: string;
    /** Open Graph type for this page. */
    type?: 'website' | 'product' | 'article';
    /** schema.org graph(s) that describe this page. */
    jsonLd?: unknown[];
    /** Keep private/account pages out of search results. */
    noindex?: boolean;
}

const ROBOTS_INDEX = 'index, follow, max-image-preview:large, max-snippet:-1';
const ROBOTS_NOINDEX = 'noindex, nofollow';
const JSON_LD_ID = 'page-structured-data';

function ensureMeta(attr: 'name' | 'property', key: string): HTMLMetaElement {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
    if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, key);
        document.head.appendChild(element);
    }
    return element;
}

function ensureCanonical(): HTMLLinkElement {
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
    }
    return link;
}

/**
 * Sets everything a crawler or answer engine reads for the current view:
 * title, description, canonical, robots, Open Graph, Twitter cards and
 * page-specific JSON-LD. Restores the previous values on unmount.
 */
export function usePageMeta(title: string, description?: string, options: PageMetaOptions = {}): void {
    const { canonicalPath, image, type = 'website', jsonLd, noindex = false } = options;
    // Serialised so the effect only re-runs when the actual graph changes.
    const jsonLdKey = jsonLd && jsonLd.length > 0 ? JSON.stringify(jsonLd) : '';

    useEffect(() => {
        const descriptionEl = ensureMeta('name', 'description');
        const robotsEl = ensureMeta('name', 'robots');
        const canonicalEl = ensureCanonical();

        const previous = {
            title: document.title,
            description: descriptionEl.content,
            robots: robotsEl.content,
            canonical: canonicalEl.getAttribute('href'),
        };

        const url = absoluteUrl(canonicalPath ?? window.location.pathname);
        const shareImage = absoluteUrl(image ?? DEFAULT_OG_IMAGE);

        document.title = title;
        if (description) descriptionEl.content = description;

        robotsEl.content = noindex ? ROBOTS_NOINDEX : ROBOTS_INDEX;
        canonicalEl.href = url;

        ensureMeta('property', 'og:site_name').content = SITE_NAME;
        ensureMeta('property', 'og:title').content = title;
        ensureMeta('property', 'og:type').content = type;
        ensureMeta('property', 'og:url').content = url;
        ensureMeta('property', 'og:image').content = shareImage;
        ensureMeta('property', 'og:image:secure_url').content = shareImage;
        ensureMeta('property', 'og:image:alt').content = title + ' — ' + SITE_NAME;
        ensureMeta('property', 'og:locale').content = 'en_IN';
        if (description) ensureMeta('property', 'og:description').content = description;

        const dimensionKeys = ['og:image:width', 'og:image:height', 'og:image:type'];
        if (image) {
            dimensionKeys.forEach(key => {
                document.head.querySelector('meta[property="' + key + '"]')?.remove();
            });
        } else {
            ensureMeta('property', 'og:image:width').content = '1200';
            ensureMeta('property', 'og:image:height').content = '630';
            ensureMeta('property', 'og:image:type').content = 'image/jpeg';
        }

        ensureMeta('name', 'twitter:card').content = 'summary_large_image';
        ensureMeta('name', 'twitter:title').content = title;
        ensureMeta('name', 'twitter:image').content = shareImage;
        ensureMeta('name', 'twitter:image:alt').content = title + ' — ' + SITE_NAME;
        if (description) ensureMeta('name', 'twitter:description').content = description;

        document.getElementById(JSON_LD_ID)?.remove();
        if (jsonLdKey) {
            const script = document.createElement('script');
            script.type = 'application/ld+json';
            script.id = JSON_LD_ID;
            script.textContent = jsonLdKey;
            document.head.appendChild(script);
        }

        return () => {
            document.title = previous.title;
            if (previouslySet(description)) descriptionEl.content = previous.description;
            robotsEl.content = previous.robots;
            if (previous.canonical) canonicalEl.setAttribute('href', previous.canonical);
            else canonicalEl.remove();
            document.getElementById(JSON_LD_ID)?.remove();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- jsonLdKey captures jsonLd
    }, [title, description, canonicalPath, image, type, noindex, jsonLdKey]);
}

function previouslySet(value?: string): value is string {
    return typeof value === 'string' && value.length > 0;
}