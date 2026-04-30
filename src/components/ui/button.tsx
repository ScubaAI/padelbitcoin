import { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils'; // assume cn utility

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline';
}

export function Button({ className, variant = 'default', ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'px-4 py-2 rounded-md font-medium transition-colors',
        variant === 'default' && 'bg-primary text-white hover:bg-primary/90',
        variant === 'outline' && 'border border-primary text-primary hover:bg-primary hover:text-white',
        className
      )}
      {...props}
    />
  );
}