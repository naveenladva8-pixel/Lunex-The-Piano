import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import clsx from 'clsx';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  variant?:  'default' | 'heavy' | 'subtle' | 'elevated';
  glow?:     boolean;
  hover?:    boolean;
  padding?:  string;
}

const variantStyles = {
  default:  'glass-card',
  heavy:    'glass-card glass-heavy',
  subtle:   'border border-[var(--border-subtle)] rounded-xl bg-[rgba(255,255,255,0.03)]',
  elevated: 'glass-card shadow-xl',
};

export default function GlassCard({
  variant  = 'default',
  glow     = false,
  hover    = true,
  padding,
  className,
  children,
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      whileHover={hover ? { y: -2, scale: 1.005 } : {}}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      className={clsx(
        variantStyles[variant],
        glow && 'shadow-[0_0_32px_rgba(200,200,200,0.08)]',
        padding,
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
