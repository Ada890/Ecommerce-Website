import { useCallback, useState } from 'react';
import {
    analyzeImageSize,
    getCachedImageSize,
    rememberImageSize,
    type ImageAnalysis,
    type ImageSize,
} from '@/utility/imageSize';

interface ReportedSize extends ImageSize {
    url: string;
}

/**
 * Reads the intrinsic size of a product image as it loads (no extra requests),
 * caches it per URL, and exposes a ready-to-render analysis. Components use it to
 * pick the right object-fit, reserve the correct aspect ratio and flag low-res files.
 */
export function useImageSize(url?: string | null) {
    const [reported, setReported] = useState<ReportedSize | null>(null);

    const size: ImageSize | null =
        reported && reported.url === url ? reported : getCachedImageSize(url);
    const analysis: ImageAnalysis | null = size ? analyzeImageSize(size) : null;

    const onLoad = useCallback(
        (event: React.SyntheticEvent<HTMLImageElement>) => {
            const img = event.currentTarget;
            if (!url || !img.naturalWidth || !img.naturalHeight) return;

            const measured = rememberImageSize(url, img.naturalWidth, img.naturalHeight);
            setReported(prev =>
                prev &&
                prev.url === url &&
                prev.width === measured.width &&
                prev.height === measured.height
                    ? prev
                    : { url, ...measured },
            );
        },
        [url],
    );

    return { size, analysis, onLoad };
}