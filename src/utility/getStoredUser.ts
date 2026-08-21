export interface StoredUserSession {
    uid?: string;
    role?: string;
    name?: string;
    email?: string;
    mode?: string;
}

/**
 * Reads the persisted user session from localStorage with safe typing.
 * Returns null when absent or malformed — never throws, never returns any.
 */
export function getStoredUser(): StoredUserSession | null {
    try {
        const raw = localStorage.getItem('user');
        if (!raw) return null;

        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
            return parsed;
        }
        return null;
    } catch {
        return null;
    }
}
