import type { Product } from '@/types/type';

/** Canonical origin for the site. Override with VITE_SITE_URL at build time. */
export const SITE_URL = (
    String(import.meta.env.VITE_SITE_URL ?? '') || 'https://navbharat-khadi.web.app'
).replace(/\/+$/, '');

export const SITE_NAME = 'NavBharat Khadi Bhandar';
export const DEFAULT_OG_IMAGE = '/og-image.jpg';

export function absoluteUrl(path = '/'): string {
    if (/^https?:\/\//i.test(path)) return path;
    return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/* -------------------------------------------------------------------------- */
/* JSON-LD builders                                                           */
/* -------------------------------------------------------------------------- */

export function productJsonLd(product: Product): Record<string, unknown> {
    const url = absoluteUrl(`/productInfo/${product.id ?? ''}`);
    const availability = product.outOfStock
        ? 'https://schema.org/OutOfStock'
        : product.comingSoon
          ? 'https://schema.org/PreOrder'
          : 'https://schema.org/InStock';

    return {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.title,
        description: product.description,
        image: product.imageUrl,
        sku: product.id,
        category: product.category,
        brand: { '@type': 'Brand', name: SITE_NAME },
        offers: {
            '@type': 'Offer',
            url,
            priceCurrency: 'INR',
            price: product.price,
            availability,
            itemCondition: 'https://schema.org/NewCondition',
            seller: { '@type': 'Organization', name: SITE_NAME },
        },
    };
}

export function breadcrumbJsonLd(
    items: ReadonlyArray<{ name: string; path: string }>,
): Record<string, unknown> {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: absoluteUrl(item.path),
        })),
    };
}

export function itemListJsonLd(
    name: string,
    products: ReadonlyArray<Product>,
    limit = 24,
): Record<string, unknown> {
    return {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name,
        numberOfItems: products.length,
        itemListElement: products.slice(0, limit).map((product, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: absoluteUrl(`/productInfo/${product.id ?? ''}`),
            name: product.title,
        })),
    };
}