import { collection, getDocs } from 'firebase/firestore';
import { fireDB } from '@/firebase/FirebaseConfig';
import type { Product } from '@/types/type';

export async function getAllProducts(): Promise<Product[]> {
    const snap = await getDocs(collection(fireDB, 'products'));
    return snap.docs.map(d => ({
        id: d.id,
        ...(d.data() as Omit<Product, 'id'>)
    }));
}
