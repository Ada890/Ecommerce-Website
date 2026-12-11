import type { Category, Product } from '@/types/type';

/**
 * Rebuilds the category tree from the catalogue itself. Used as a fallback when
 * the `categories` collection cannot be read (missing rules, offline, or empty),
 * so the admin product form always has usable options.
 */
export function deriveCategories(products: ReadonlyArray<Product>): Category[] {
    const tree = new Map<string, Set<string>>();

    for (const product of products) {
        const name = product.category?.trim();
        if (!name) continue;

        const subcategories = tree.get(name) ?? new Set<string>();
        for (const sub of product.subCategories ?? []) {
            const trimmed = sub.trim();
            if (trimmed) subcategories.add(trimmed);
        }
        tree.set(name, subcategories);
    }

    return [...tree.entries()]
        .toSorted(([a], [b]) => a.localeCompare(b))
        .map(([name, subcategories]) => ({
            name,
            subCategories: [...subcategories].toSorted((a, b) => a.localeCompare(b)),
        }));
}

/** Firestore categories take precedence; catalogue-derived ones only fill the gaps. */
export function mergeCategories(primary: Category[], derived: Category[]): Category[] {
    const merged = new Map<string, Category>();

    for (const category of [...primary, ...derived]) {
        const existing = merged.get(category.name);
        if (!existing) {
            merged.set(category.name, {
                name: category.name,
                subCategories: [...category.subCategories],
            });
            continue;
        }

        existing.subCategories = [
            ...new Set([...existing.subCategories, ...category.subCategories]),
        ];
    }

    return [...merged.values()].toSorted((a, b) => a.name.localeCompare(b.name));
}