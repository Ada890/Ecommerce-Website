import { auth } from '@/firebase/FirebaseConfig';

export function getUid(): string {
    const uid = auth.currentUser?.uid;

    if (!uid) {
        throw new Error('Please log in to continue');
    }

    return uid;
}
