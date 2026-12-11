import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/utility/cn';

const baseField =
    'w-full rounded-xl border border-line bg-surface-raised px-4 text-content-strong placeholder:text-content-muted shadow-sm transition-colors focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:opacity-50';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
    ({ className, ...props }, ref) => (
        <input ref={ref} className={cn(baseField, 'h-11', className)} {...props} />
    ),
);
Input.displayName = 'Input';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
    ({ className, ...props }, ref) => (
        <textarea ref={ref} className={cn(baseField, 'py-3', className)} {...props} />
    ),
);
Textarea.displayName = 'Textarea';

export function FieldLabel({
    children,
    htmlFor,
    className,
}: {
    children: React.ReactNode;
    htmlFor?: string;
    className?: string;
}) {
    return (
        <label
            htmlFor={htmlFor}
            className={cn('mb-1.5 block text-sm font-medium text-content-strong', className)}
        >
            {children}
        </label>
    );
}

export function FieldError({ message }: { message?: string }) {
    if (!message) return null;
    return (
        <p role="alert" className="mt-1.5 text-sm font-medium text-danger">
            {message}
        </p>
    );
}
