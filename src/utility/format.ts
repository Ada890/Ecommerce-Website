/** Shared INR formatting so prices render identically on every surface. */
export function formatINR(value: number, maximumFractionDigits = 2): string {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits })}`;
}