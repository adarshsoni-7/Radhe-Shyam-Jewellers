import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'action' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface SharedProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  className?: string;
  children: ReactNode;
}

type LinkButtonProps = SharedProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

type NativeButtonProps = SharedProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

export type ButtonProps = LinkButtonProps | NativeButtonProps;

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#402309] text-[#FBF8F4] border border-[#402309] shadow-[0_6px_18px_-10px_rgba(64,35,9,0.55)] hover:bg-[#A96C20] hover:border-[#A96C20] hover:shadow-[0_12px_24px_-12px_rgba(169,108,32,0.5)] active:bg-[#2C1706] active:border-[#2C1706] disabled:bg-[#CFC8C0] disabled:border-[#CFC8C0] disabled:text-[#FBF8F4] disabled:shadow-none',
  secondary:
    'bg-[#FBF8F4] text-[#402309] border border-[#C49A55] hover:bg-[#F5EEE6] hover:border-[#A96C20] hover:text-[#292019] active:bg-[#F0E6DC] disabled:bg-[#F8F3ED] disabled:border-[#E6DCD1] disabled:text-[#A89E93]',
  action:
    'bg-[#F0E6DC] text-[#292019] border border-[#E6DCD1] hover:bg-[#E6DCD1] hover:border-[#C49A55]/70 active:bg-[#DFD3C5] disabled:bg-[#F5EEE6] disabled:text-[#A89E93]',
  ghost:
    'bg-transparent text-[#292019] border border-transparent hover:text-[#A96C20] hover:bg-[#F5EEE6]/70 active:bg-[#F0E6DC] disabled:text-[#A89E93]',
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] px-4 py-2 text-[13px] tracking-[0.02em] gap-1.5',
  md: 'min-h-[44px] px-6 py-2.5 text-[length:var(--type-nav-size)] tracking-[0.02em] gap-2',
  lg: 'min-h-[48px] px-7 py-3 text-[length:var(--type-nav-size)] tracking-[0.02em] gap-2',
};

export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    loading = false,
    className = '',
    children,
    ...rest
  } = props;

  const classes = [
    'btn-luxury inline-flex items-center justify-center rounded-[8px] font-[family-name:var(--font-body)] font-semibold whitespace-nowrap shrink-0',
    'transition-[background-color,border-color,color,transform,box-shadow] duration-250 ease-out cursor-pointer',
    'active:translate-y-0 disabled:cursor-not-allowed disabled:pointer-events-none',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]',
    VARIANT_STYLES[variant],
    SIZE_STYLES[size],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if ('href' in props && props.href !== undefined) {
    const anchorProps = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a href={props.href} className={classes} aria-busy={loading || undefined} {...anchorProps}>
        {children}
      </a>
    );
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      type={buttonProps.type ?? 'button'}
      disabled={buttonProps.disabled || loading}
      aria-busy={loading || undefined}
      className={classes}
      {...buttonProps}
    >
      {children}
    </button>
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
  size?: 'sm' | 'md';
  children: ReactNode;
}

export function IconButton({
  label,
  active = false,
  size = 'md',
  className = '',
  children,
  ...rest
}: IconButtonProps) {
  const dimension = size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  return (
    <button
      type={rest.type ?? 'button'}
      aria-label={label}
      aria-pressed={rest['aria-pressed']}
      className={[
        'inline-flex items-center justify-center rounded-full border cursor-pointer shrink-0',
        'transition-[background-color,border-color,color,transform] duration-250 ease-out',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F4]',
        active
          ? 'bg-[#F0E6DC] border-[#C49A55] text-[#402309]'
          : 'bg-[#FBF8F4]/92 border-[#E6DCD1] text-[#292019] hover:border-[#C49A55] hover:bg-[#F5EEE6] hover:text-[#402309]',
        dimension,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </button>
  );
}
