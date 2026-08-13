import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'normal' | 'small' | 'icon';
  busy?: boolean;
  children: ReactNode;
}

export function Button({ variant = 'primary', size = 'normal', busy = false, className = '', disabled, children, ...props }: ButtonProps) {
  return <button className={`button button--${variant} button--${size} ${className}`} disabled={disabled || busy} {...props}>
    {busy && <LoaderCircle size={18} className="spin" aria-hidden="true" />}{children}
  </button>;
}
