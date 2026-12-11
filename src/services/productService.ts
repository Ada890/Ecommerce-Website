import { collection, getDocs, type DocumentData } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';
import type { Product, ProductOptionsPayload } from '@/types/type';

/**
 * Tags can arrive as an array of strings or as one string containing commas.
 * Split, trim and de-duplicate so previews and detail pages always render
 * one clean, individual tag per chip.
 */
function normalizeTags(raw: unknown): string[] {
    if (!Array.isArray(raw)) return [];

    const seen = new Set<string>();
    const tags: string[] = [];

    for (const entry of raw) {
        if (typeof entry !== 'string') continue;
        for (const part of entry.split(',')) {
            const tag = part.trim();
            if (!tag) continue;
            const key = tag.toLowerCase();
            if (seen.has(key)) continue;
            seen.add(key);
            tags.push(tag);
        }
    }

    return tags;
}

export function mapDocumentToProduct(id: string, data: DocumentData): Product {
    const rawOptions = data.options as Partial<ProductOptionsPayload> | undefined;
    const category = typeof data.category === 'string' ? data.category : '';

    return {
        id,
        title: typeof data.title === 'string' ? data.title : '',
        description: typeof data.description === 'string' ? data.description : '',
        tags: normalizeTags(data.tags),
        price: typeof data.price === 'number' ? data.price : Number(data.price ?? 0),
        category,
        subCategories: Array.isArray(data.subCategories)
            ? data.subCategories.filter((s): s is string => typeof s === 'string')
            : undefined,
        imageUrl: Array.isArray(data.imageUrl)
            ? data.imageUrl.filter((u): u is string => typeof u === 'string')
            : [],
        time: typeof data.time === 'string' ? data.time : '',
        date: typeof data.date === 'string' ? data.date : '',
        outOfStock: Boolean(data.outOfStock),
        comingSoon: Boolean(data.comingSoon),
        options: rawOptions
            ? {
                  category: typeof rawOptions.category === 'string' ? rawOptions.category : category,
                  availableSizes: Array.isArray(rawOptions.availableSizes)
                      ? rawOptions.availableSizes.filter((s): s is string => typeof s === 'string')
                      : [],
                  availableTypes: Array.isArray(rawOptions.availableTypes)
                      ? rawOptions.availableTypes.filter((t): t is string => typeof t === 'string')
                      : [],
              }
            : undefined,
    };
}

export async function getAllProducts(): Promise<Product[]> {
    const snap = await getDocs(collection(fireDB, 'products'));
    return snap.docs.map(d => mapDocumentToProduct(d.id, d.data()));
}