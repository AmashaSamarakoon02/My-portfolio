import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { safeUrl } from '../../utils/url';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
type Size = 'sm' | 'md' | 'lg' | 'icon';

const base =
  'inline-flex min-w-0 items-center justify-center gap-2 rounded-xl font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 text-center';
const variants: Record<Variant, string> = {
  primary: 'bg-accent text-onaccent hover:bg-accent/90 shadow-sm',
  secondary: 'bg-elevated text-fg border border-line hover:border-accent/60 hover:text-accent',
  outline: 'border border-accent/50 text-accent hover:bg-accent/10',
  ghost: 'text-muted hover:text-fg hover:bg-elevated',
  danger: 'bg-danger/10 text-danger border border-danger/30 hover:bg-danger/20',
};
const sizes: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-sm sm:text-base',
  icon: 'h-9 w-9 p-0',
};

export const buttonClass = (variant: Variant = 'primary', size: Size = 'md', extra = '') =>
  `${base} ${variants[variant]} ${sizes[size]} ${extra}`;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', className = '', type = 'button', ...rest },
  ref,
) {
  return <button ref={ref} type={type} className={buttonClass(variant, size, className)} {...rest} />;
});

interface LinkButtonProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string;
  variant?: Variant;
  size?: Size;
  external?: boolean;
  children: ReactNode;
  showExternalIcon?: boolean;
}

/** Anchor styled as a button. External URLs are validated; unsafe/empty URLs render nothing. */
export function LinkButton({ href, variant = 'secondary', size = 'md', external, className = '', children, showExternalIcon, ...rest }: LinkButtonProps) {
  const isHash = href.startsWith('#');
  const url = isHash ? href : safeUrl(href);
  if (!url) return null;
  const ext = external ?? !isHash;
  return (
    <a
      href={url}
      className={buttonClass(variant, size, className)}
      {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    >
      {children}
      {ext && showExternalIcon && <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden />}
      {ext && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  );
}
