import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AiOutlineClose } from 'react-icons/ai';
import { cn } from '@/utility/cn';

export interface ModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    maxWidthClass?: string;
    className?: string;
}

/**
 * Accessible top-layer modal built with React `createPortal` and native HTML `<dialog>`.
 * Follows Modern Web Guidance (`dialog` and `light-dismiss-a-dialog`):
 * - Opens via `dialog.showModal()` for top-layer focus containment, inert background, and Esc dismissal.
 * - Uses declarative `closedby="any"` with a pointer-coordinate fallback for browsers lacking `closedBy`.
 * - Avoids redundant `role="dialog"` / `aria-modal` and avoids locking `body` overflow.
 */
export const Modal: React.FC<ModalProps> = ({
    open,
    onClose,
    title,
    subtitle,
    children,
    footer,
    maxWidthClass = 'max-w-lg',
    className,
}) => {
    const dialogRef = useRef<HTMLDialogElement | null>(null);
    const titleId = useId();
    const subtitleId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (open && !dialog.open) {
            dialog.showModal();
        } else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog || !open) return () => {};

        const handleClose = () => {
            dialog.returnValue = '';
            onClose();
        };

        dialog.addEventListener('close', handleClose);

        // Mandatory fallback for browsers without native `closedby="any"` support
        let cleanupFallback: (() => void) | undefined;
        if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
            let pressedOutside = false;
            const isOutside = (e: PointerEvent) => {
                const r = dialog.getBoundingClientRect();
                return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
            };
            const onPointerDown = (e: PointerEvent) => {
                if (e.target === dialog) {
                    pressedOutside = isOutside(e);
                } else {
                    pressedOutside = false;
                }
            };
            const onPointerUp = (e: PointerEvent) => {
                if (pressedOutside && e.target === dialog && isOutside(e)) {
                    dialog.close();
                }
                pressedOutside = false;
            };
            dialog.addEventListener('pointerdown', onPointerDown);
            dialog.addEventListener('pointerup', onPointerUp);
            cleanupFallback = () => {
                dialog.removeEventListener('pointerdown', onPointerDown);
                dialog.removeEventListener('pointerup', onPointerUp);
            };
        }

        return () => {
            dialog.removeEventListener('close', handleClose);
            cleanupFallback?.();
        };
    }, [open, onClose]);

    if (!open || typeof document === 'undefined') return null;

    return createPortal(
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            aria-describedby={subtitle ? subtitleId : undefined}
            {...({ closedby: 'any' } as Record<string, string>)}
            className={cn(
                'm-auto w-[calc(100%-2rem)] rounded-card border border-line bg-surface-raised p-0 text-content-strong shadow-2xl open:animate-fade-up',
                maxWidthClass,
                className,
            )}
        >
            <div className="flex max-h-[85vh] flex-col">
                <header className="flex items-start justify-between gap-4 border-b border-line bg-surface-alt px-6 py-4">
                    <div className="min-w-0">
                        <h1 id={titleId} className="font-display text-xl font-bold tracking-tight text-content-strong">
                            {title}
                        </h1>
                        {subtitle && (
                            <p id={subtitleId} className="mt-0.5 truncate text-xs text-content-muted">
                                {subtitle}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={() => dialogRef.current?.close()}
                        aria-label="Close dialog"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-content-muted transition-colors hover:bg-surface hover:text-content-strong"
                    >
                        <AiOutlineClose size={18} />
                    </button>
                </header>

                <div className="overflow-y-auto px-6 py-5">{children}</div>

                {footer && (
                    <footer className="flex items-center justify-end gap-3 border-t border-line bg-surface-alt px-6 py-3.5">
                        {footer}
                    </footer>
                )}
            </div>
        </dialog>,
        document.body,
    );
};
