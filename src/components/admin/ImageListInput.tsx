import React from 'react';
import { FaTimes, FaUpload } from 'react-icons/fa';
import { useStorageUpload } from '@hooks/useStorageUpload';
import { deleteObject, ref } from 'firebase/storage';
import { storage } from '@/firebase/FirebaseConfig';
import type { ImageListInputProps } from '@/types/type';
import { FieldLabel } from '@/components/ui/Input';
import { useImageSize } from '@/hooks/useImageSize';
import { cn } from '@/utility/cn';

/**
 * Thumbnail that reports its intrinsic size, so whoever uploads the image can
 * see whether it is big enough for the gallery (amber = below 800 px long edge).
 */
const AnalyzedThumb: React.FC<{ url: string; index: number }> = ({ url, index }) => {
    const { analysis, onLoad } = useImageSize(url);

    return (
        <>
            <img
                src={url}
                alt={`Product preview ${index + 1}`}
                loading="lazy"
                onLoad={onLoad}
                className="h-full w-full object-cover"
            />
            {analysis && (
                <span
                    title={`${analysis.orientation} · ${analysis.ratioLabel} · ${analysis.megapixels.toFixed(1)} MP`}
                    className={cn(
                        'absolute inset-x-0 bottom-0 truncate px-1 py-0.5 text-center font-mono text-[10px] leading-tight text-white',
                        analysis.isLowResolution ? 'bg-amber-600/95' : 'bg-charcoal-950/70',
                    )}
                >
                    {analysis.width}×{analysis.height}
                </span>
            )}
        </>
    );
};

export const ImageListInput: React.FC<ImageListInputProps> = ({
    images,
    onAdd,
    onRemove,
    folder = 'product-images',
    label = 'Product Images',
}) => {
    const { uploadFile, progress, error } = useStorageUpload(folder);

    const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;
        const results = await Promise.allSettled(Array.from(files).map(file => uploadFile(file)));
        for (const result of results) {
            if (result.status === 'fulfilled') onAdd(result.value);
        }
        e.target.value = '';
    };

    const handleRemove = async (idx: number, url: string) => {
        try {
            const parts = url.split('/o/')[1];
            if (parts) {
                const encodedPath = parts.split('?')[0];
                const path = decodeURIComponent(encodedPath);
                const imageRef = ref(storage, path);
                await deleteObject(imageRef);
            }
        } catch {
            // Proceed to remove reference even if storage object is already deleted
        }
        onRemove(idx);
    };

    return (
        <div className="space-y-3">
            <FieldLabel>{label}</FieldLabel>
            <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface-alt px-4 text-sm font-semibold text-content-strong transition-colors hover:bg-khadi-200/70 dark:hover:bg-charcoal-800">
                    <FaUpload aria-hidden />
                    <span>Upload Images</span>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleFiles}
                        className="hidden"
                        multiple
                    />
                </label>
                {progress !== null && (
                    <span className="font-mono text-xs text-content-muted">
                        Uploading… {progress}%
                    </span>
                )}
                {error && <span className="text-xs font-medium text-red-600">Error: {error}</span>}
            </div>

            {images.length > 0 && (
                <div className="flex flex-wrap gap-3 pt-1">
                    {images.map((url, idx) => (
                        <div
                            key={url}
                            className="relative h-24 w-24 overflow-hidden rounded-xl border border-line bg-surface-alt"
                        >
                            <AnalyzedThumb url={url} index={idx} />
                            <button
                                type="button"
                                aria-label={`Remove image ${idx + 1}`}
                                onClick={() => handleRemove(idx, url)}
                                className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-charcoal-950/80 text-white transition-colors hover:bg-red-600"
                            >
                                <FaTimes size={12} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};