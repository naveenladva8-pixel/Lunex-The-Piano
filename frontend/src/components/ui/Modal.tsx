import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import clsx from 'clsx';

interface ModalProps {
  isOpen:     boolean;
  onClose:    () => void;
  title?:     string;
  subtitle?:  string;
  children:   React.ReactNode;
  size?:      'sm' | 'md' | 'lg' | 'full';
  footer?:    React.ReactNode;
  showClose?: boolean;
}

const sizeMap = {
  sm:   'max-w-sm',
  md:   'max-w-md',
  lg:   'max-w-lg',
  full: 'max-w-full m-0 rounded-none h-full',
};

export default function Modal({
  isOpen, onClose, title, subtitle, children,
  size = 'md', footer, showClose = true,
}: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
            style={{ background: 'rgba(9,9,9,0.75)', backdropFilter: 'blur(8px)' }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{  opacity: 0, y: 16,  scale: 0.97 }}
            transition={{ duration: 0.26, ease: [0.34, 1.56, 0.64, 1] }}
            className={clsx(
              'relative w-full z-10',
              'glass-card rounded-2xl overflow-hidden',
              sizeMap[size],
            )}
          >
            {/* Top shine */}
            <div
              className="absolute top-0 left-0 right-0 h-px opacity-40"
              style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.5) 50%, transparent 100%)' }}
            />

            {(title || showClose) && (
              <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-[var(--border)]">
                <div>
                  {title && (
                    <h2 className="text-lg font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                      {title}
                    </h2>
                  )}
                  {subtitle && (
                    <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>
                  )}
                </div>
                {showClose && (
                  <motion.button
                    whileHover={{ scale: 1.08, rotate: 90 }}
                    whileTap={{ scale: 0.92 }}
                    transition={{ duration: 0.2 }}
                    onClick={onClose}
                    className="w-8 h-8 rounded-lg flex items-center justify-center ml-4 flex-shrink-0"
                    style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}
                  >
                    <X size={15} style={{ color: 'var(--text-muted)' }} />
                  </motion.button>
                )}
              </div>
            )}

            <div className="px-6 py-5 overflow-y-auto max-h-[70vh]">{children}</div>

            {footer && (
              <div className="px-6 pb-5 pt-2 border-t border-[var(--border)]">{footer}</div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
