
export function getUid(): string {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const uid = user?.uid as string | undefined;
    if (!uid) {
        window.location.href = '/login';
        throw new Error('Redirecting to login page');
    }
    return uid;
}