import type { PropsWithChildren } from 'react';
import { cn } from '@/utility/cn';

interface CollapsibleProps extends PropsWithChildren {
    /** Whether the panel is expanded. */
    open: boolean;
    /** id referenced by the trigger's `aria-controls`. */
    id: string;
    className?: string;
}

/**
 * Height-animated disclosure panel using the CSS grid `0fr → 1fr` technique.
 * Works in Firefox/Safari without JS measurement or extra libraries, keeps
 * content mounted (so state survives), and is fully removed from the tab
 * order and a11y tree while collapsed via `inert`.
 */
export function Collapsible({ open, id, className, children }: CollapsibleProps) {
    return (
        <div
            id={id}
            aria-hidden={!open}
            inert={!open}
            className={cn(
                'grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none',
                open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                className,
            )}
        >
            <div className="min-h-0 overflow-hidden">
                <div
                    className={cn(
                        'pt-3 transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none',
                        open ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0',
                    )}
                >
                    {children}
                </div>
            </div>
        </div>
    );
}