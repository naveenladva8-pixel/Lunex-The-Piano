import React, { forwardRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?:        string;
  error?:        string;
  hint?:         string;
  leftIcon?:     React.ReactNode;
  rightElement?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightElement, className, id, ...rest }, ref) => {
    const [focused, setFocused] = useState(false);
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium tracking-wider uppercase px-0.5"
            style={{ color: 'var(--text-muted)' }}
          >
            {label}
          </label>
        )}

        <div
          className={clsx(
            'relative flex items-center transition-all duration-200',
            'glass-input',
            focused && !error && 'border-[var(--border-focus)] shadow-[0_0_0_3px_rgba(168,168,168,0.07)]',
            error && 'border-[rgba(255,69,58,0.5)] shadow-[0_0_0_3px_rgba(255,69,58,0.08)]',
          )}
        >
          {leftIcon && (
            <span className="pl-4 text-[var(--text-disabled)] shrink-0">{leftIcon}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            onFocus={(e) => { setFocused(true); rest.onFocus?.(e); }}
            onBlur={(e)  => { setFocused(false); rest.onBlur?.(e); }}
            className={clsx(
              'flex-1 bg-transparent py-3 text-base text-[var(--text-primary)]',
              'placeholder-[var(--text-disabled)] outline-none w-full',
              leftIcon    ? 'pl-3'  : 'pl-4',
              rightElement ? 'pr-3' : 'pr-4',
              className,
            )}
            style={{ fontFamily: 'inherit', fontSize: '15px' }}
            {...rest}
          />
          {rightElement && (
            <span className="pr-3 shrink-0">{rightElement}</span>
          )}
        </div>

        <AnimatePresence mode="wait">
          {error ? (
            <motion.p
              key="error"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="text-xs px-0.5"
              style={{ color: 'var(--color-error)' }}
            >
              {error}
            </motion.p>
          ) : hint ? (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs px-0.5"
              style={{ color: 'var(--text-disabled)' }}
            >
              {hint}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
