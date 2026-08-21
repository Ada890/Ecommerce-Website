import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';
import type { Product } from '@/types/type';

export async function getAllProducts(): Promise<Product[]> {
    const snap = await getDocs(collection(fireDB, 'products'));
    return snap.docs.map(d => ({
        id: d.id,
        ...(d.data() as Omit<Product, 'id'>)
    }));
}

export async function getProductById(productId: string): Promise<Product | null> {
    const snap = await getDoc(doc(fireDB, 'products', productId));

    if (!snap.exists()) {
        return null;
    }

    return {
        id: snap.id,
        ...(snap.data() as Omit<Product, 'id'>),
    };
}
