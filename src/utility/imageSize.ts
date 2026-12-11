export interface ImageSize {
    width: number;
    height: number;
}

export type ImageOrientation = 'portrait' | 'square' | 'landscape';

export interface ImageAnalysis extends ImageSize {
    /** width / height — 0.8 for a 4:5 portrait, 1.5 for a 3:2 landscape. */
    aspectRatio: number;
    orientation: ImageOrientation;
    megapixels: number;
    /** Longest edge in pixels. */
    longEdge: number;
    /** True when the file is too small to look sharp at gallery size. */
    isLowResolution: boolean;
    /** `1200 × 1500` */
    label: string;
    /** Reduced aspect ratio, e.g. `4:5`. */
    ratioLabel: string;
}

/** Below this the image visibly softens on large screens. */
export const MINIMUM_LONG_EDGE = 800;

const sizeCache = new Map<string, ImageSize>();

export function getCachedImageSize(url?: string | null): ImageSize | null {
    if (!url) return null;
    return sizeCache.get(url) ?? null;
}

/**
 * Stores the intrinsic size reported by a loaded <img>. Using the element's
 * naturalWidth/naturalHeight means the analyzer never triggers an extra request:
 * it reuses the image the browser already decoded.
 */
export function rememberImageSize(url: string, width: number, height: number): ImageSize {
    const size = { width, height };
    sizeCache.set(url, size);
    return size;
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export function analyzeImageSize(size: ImageSize): ImageAnalysis {
    const { width, height } = size;
    const aspectRatio = width / height;
    const longEdge = Math.max(width, height);

    const divisor = gcd(width, height) || 1;
    const ratioWidth = Math.round(width / divisor);
    const ratioHeight = Math.round(height / divisor);
    // Collapse unwieldy ratios (1200:1501) into their simplified form only when small.
    const ratioLabel =
        ratioWidth <= 32 && ratioHeight <= 32 ? `${ratioWidth}:${ratioHeight}` : `${aspectRatio.toFixed(2)}:1`;

    return {
        width,
        height,
        aspectRatio,
        orientation: width === height ? 'square' : width > height ? 'landscape' : 'portrait',
        megapixels: (width * height) / 1_000_000,
        longEdge,
        isLowResolution: longEdge < MINIMUM_LONG_EDGE,
        label: `${width} × ${height}`,
        ratioLabel,
    };
}

/** Keeps a gallery frame from becoming absurdly tall or wide for extreme images. */
export function clampAspect(ratio: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, ratio));
}