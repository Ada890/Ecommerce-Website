import React from 'react';
import { useImageSize } from '@/hooks/useImageSize';
import { cn } from '@/utility/cn';

export interface ProductImageProps {
    src: string;
    alt: string;
    className?: string;
    loading?: 'lazy' | 'eager';
    /** Show the dev-only intrinsic-size badge (used by the catalogue card). */
    showSizeBadge?: boolean;
}

/**
 * Shared product thumbnail: landscape shots are letterboxed (object-contain),
 * portrait/square shots fill the frame (object-cover). The frame itself
 * (aspect/overflow) is owned by the parent.
 */
export const ProductImage: React.FC<ProductImageProps> = ({
    src,
    alt,
    className,
    loading = 'lazy',
    showSizeBadge = false,
}) => {
    const { size: imageSize, analysis: imageAnalysis, onLoad: handleImageLoad } = useImageSize(src);
    const preferContain = Boolean(imageAnalysis && imageAnalysis.aspectRatio > 1.2);

    return (
        <>
            <img
                src={src}
                alt={alt}
                width={imageSize?.width}
                height={imageSize?.height}
                loading={loading}
                decoding="async"
                onLoad={handleImageLoad}
                className={cn(
                    'h-full w-full object-center transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none',
                    preferContain ? 'object-contain' : 'object-cover',
                    className,
                )}
            />
            {showSizeBadge && import.meta.env.DEV && imageAnalysis && (
                <span
                    className="pointer-events-none absolute bottom-1.5 left-1.5 rounded bg-charcoal-950/75 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white"
                    title={`${imageAnalysis.orientation} · ${imageAnalysis.ratioLabel}`}
                >
                    {imageAnalysis.width}×{imageAnalysis.height}
                </span>
            )}
        </>
    );
};