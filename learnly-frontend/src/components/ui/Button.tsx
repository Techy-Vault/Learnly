import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility to merge tailwind classes safely.
 */
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    const variants = {
      primary: 'bg-green text-white hover:bg-green-dark hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(45,106,79,0.2)] shadow-[0_4px_16px_rgba(45,106,79,0.2)]',
      secondary: 'bg-transparent border-[1.5px] border-green text-green hover:bg-pale',
      ghost: 'bg-transparent border-none text-body hover:bg-surface hover:text-near-black',
      outline: 'bg-transparent border-2 border-green text-green hover:bg-green/10',
      danger: 'bg-brand-red/10 text-brand-red hover:bg-brand-red hover:text-white border border-brand-red/20',
    };

    const sizes = {
      sm: 'h-11 px-4 text-xs',
      md: 'h-[44px] px-6 text-sm',
      lg: 'h-[54px] px-8 text-base',
      icon: 'p-2 h-11 w-11',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center rounded-btn font-bold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
