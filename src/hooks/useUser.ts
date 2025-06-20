import { useEffect, useState } from 'react';
import {StoredUser} from "@/types/type.ts";

export function useUser() {
    const [uid, setUid] = useState<string>('');

    useEffect(() => {
        const raw = localStorage.getItem('user');
        if (raw) {
            try {
                const user: StoredUser = JSON.parse(raw);
                if (user.uid) setUid(user.uid);
            } catch {
                console.warn('Could not parse stored user');
            }
        }
    }, []);

    return { uid };
}
