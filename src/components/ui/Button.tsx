import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { FaSpinner } from 'react-icons/fa';
import { cn } from '@/utility/cn';

const buttonVariants = cva(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
    {
        variants: {
            variant: {
                primary:
                    'bg-indigo-dye-700 text-white shadow-sm hover:bg-indigo-dye-800 dark:bg-indigo-dye-500 dark:hover:bg-indigo-dye-400 dark:text-charcoal-950',
                secondary:
                    'border border-line bg-surface-raised text-content-strong shadow-sm hover:bg-surface-alt',
                highlight:
                    'bg-sindoor-600 text-white shadow-sm hover:bg-sindoor-700 dark:bg-sindoor-500 dark:hover:bg-sindoor-400',
                ghost: 'text-content hover:bg-surface-alt',
                danger: 'bg-danger text-white shadow-sm hover:bg-danger/90 dark:text-charcoal-950',
            },
            size: {
                sm: 'h-9 px-3 text-sm',
                md: 'h-11 px-5 text-sm',
                lg: 'h-12 px-7 text-base',
                icon: 'h-10 w-10',
            },
        },
        defaultVariants: {
            variant: 'primary',
            size: 'md',
        },
    },
);

export interface ButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement>,
        VariantProps<typeof buttonVariants> {
    loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, loading, children, disabled, ...props }, ref) => (
        <button
            ref={ref}
            className={cn(buttonVariants({ variant, size }), className)}
            disabled={disabled || loading}
            {...props}
        >
            {loading && <FaSpinner className="size-4 animate-spin" aria-hidden />}
            {children}
        </button>
    ),
);
Button.displayName = 'Button';

export { buttonVariants };
