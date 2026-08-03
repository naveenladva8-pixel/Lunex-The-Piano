import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

type Variant  = 'primary' | 'ghost' | 'danger' | 'icon';
type Size     = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:   Variant;
  size?:      Size;
  loading?:   boolean;
  leftIcon?:  React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const sizeMap: Record<Size, string> = {
  xs: 'h-7  px-3   text-xs  gap-1.5 rounded-[var(--radius-sm)]',
  sm: 'h-9  px-4   text-sm  gap-2   rounded-[var(--radius-md)]',
  md: 'h-11 px-5   text-base gap-2  rounded-[var(--radius-md)]',
  lg: 'h-13 px-7   text-lg  gap-2.5 rounded-[var(--radius-lg)]',
};

const variantMap: Record<Variant, string> = {
  primary: 'btn-primary',
  ghost:   'btn-ghost',
  danger:  'btn-danger',
  icon:    'btn-ghost !p-0 !rounded-xl aspect-square',
};

const Spinner = () => (
  <motion.svg
    animate={{ rotate: 360 }}
    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
    width="15" height="15" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
  >
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" opacity="0.25"/>
    <path d="M12 2v4"/>
  </motion.svg>
);

export default function Button({
  variant   = 'primary',
  size      = 'md',
  loading   = false,
  disabled,
  children,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className,
  onClick,
  ...rest
}: ButtonProps) {
  const off = disabled || loading;

  return (
    <motion.button
      whileHover={off ? {} : { y: variant === 'primary' ? -1 : 0, scale: variant === 'icon' ? 1.05 : 1 }}
      whileTap={off   ? {} : { scale: 0.96 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      disabled={off}
      onClick={off ? undefined : onClick}
      className={clsx(
        'inline-flex items-center justify-center select-none font-semibold',
        'transition-all focus-visible:ring-2 focus-visible:ring-silver/40 focus-visible:outline-none',
        variantMap[variant],
        sizeMap[size],
        fullWidth && 'w-full',
        className,
      )}
      {...(rest as any)}
    >
      {loading ? <Spinner /> : (
        <>
          {leftIcon  && <span className="shrink-0">{leftIcon}</span>}
          {children}
          {rightIcon && <span className="shrink-0">{rightIcon}</span>}
        </>
      )}
    </motion.button>
  );
}
