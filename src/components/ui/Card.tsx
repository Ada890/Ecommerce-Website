import { forwardRef, type HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utility/cn';

export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div
            ref={ref}
            className={cn(
                'rounded-card border border-line bg-surface-raised text-content-strong shadow-card',
                className,
            )}
            {...props}
        />
    ),
);
Card.displayName = 'Card';

const badgeVariants = cva(
    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
    {
        variants: {
            variant: {
                default: 'bg-indigo-dye-100 text-indigo-dye-800 dark:bg-indigo-dye-900 dark:text-indigo-dye-200',
                highlight: 'bg-sindoor-100 text-sindoor-800 dark:bg-sindoor-900/60 dark:text-sindoor-300',
                success: 'bg-green-100 text-green-800 dark:bg-green-900/60 dark:text-green-300',
                warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/60 dark:text-yellow-300',
                outline: 'border border-line text-content-muted',
            },
        },
        defaultVariants: { variant: 'default' },
    },
);

export interface BadgeProps
    extends HTMLAttributes<HTMLSpanElement>,
        VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
    return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            aria-hidden
            className={cn('animate-pulse rounded-xl bg-khadi-200/70 dark:bg-charcoal-900', className)}
            {...props}
        />
    );
}
