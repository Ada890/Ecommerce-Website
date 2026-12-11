import type { RazorpayCheckout } from '@/types/type';

declare global {
    interface Window {
        Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckout;
    }
}

const SDK_URL = 'https://checkout.razorpay.com/v1/checkout.js';

let pendingLoad: Promise<void> | null = null;

/**
 * Loads checkout.js once, on demand. The script is only fetched when a payment
 * actually starts, so it stays off the critical path.
 */
export function loadRazorpaySDK(): Promise<void> {
    if (typeof window === 'undefined') return Promise.resolve();
    if (window.Razorpay) return Promise.resolve();

    if (!pendingLoad) {
        pendingLoad = new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.src = SDK_URL;
            script.async = true;
            script.addEventListener('load', () => resolve(), { once: true });
            script.addEventListener(
                'error',
                () => {
                    pendingLoad = null;
                    script.remove();
                    reject(new Error('Razorpay SDK failed to load'));
                },
                { once: true },
            );
            document.body.appendChild(script);
        });
    }

    return pendingLoad;
}
