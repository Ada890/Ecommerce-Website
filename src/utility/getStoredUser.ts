import { THEME_MODES, USER_ROLES, type StoredUser, type ThemeMode, type UserRole } from '@/types/type';

function isUserRole(val: unknown): val is UserRole {
    return typeof val === 'string' && (USER_ROLES as readonly string[]).includes(val);
}

function isThemeMode(val: unknown): val is ThemeMode {
    return typeof val === 'string' && (THEME_MODES as readonly string[]).includes(val);
}

function isRecord(val: unknown): val is Record<string, unknown> {
    return Boolean(val) && typeof val === 'object';
}

/**
 * Reads the persisted user session from localStorage with strict runtime validation.
 * Single source of truth derived from `StoredUser` in `@/types/type`.
 */
export function getStoredUser(): StoredUser | null {
    try {
        const raw = localStorage.getItem('user');
        if (!raw) return null;

        const parsed: unknown = JSON.parse(raw);
        if (!isRecord(parsed)) return null;

        if (typeof parsed.uid !== 'string' || !parsed.uid) return null;

        return {
            uid: parsed.uid,
            email: typeof parsed.email === 'string' ? parsed.email : null,
            name: typeof parsed.name === 'string' ? parsed.name : null,
            role: isUserRole(parsed.role) ? parsed.role : 'user',
            mode: isThemeMode(parsed.mode) ? parsed.mode : 'light',
        };
    } catch {
        return null;
    }
}