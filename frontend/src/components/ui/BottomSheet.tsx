import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import clsx from 'clsx';

interface BottomSheetProps {
  isOpen:    boolean;
  onClose:   () => void;
  title?:    string;
  children:  React.ReactNode;
  height?:   'auto' | 'half' | 'most' | 'full';
  showHandle?: boolean;
}

const heightMap = {
  auto: '',
  half: 'max-h-[55vh]',
  most: 'max-h-[80vh]',
  full: 'h-[90vh]',
};

export default function BottomSheet({
  isOpen, onClose, title, children,
  height = 'auto', showHandle = true,
}: BottomSheetProps) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else        document.body.style.overflow = '';
    return ()  => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
            style={{ background: 'rgba(9,9,9,0.72)', backdropFilter: 'blur(6px)' }}
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className={clsx(
              'relative w-full z-10 flex flex-col',
              'glass-heavy rounded-t-3xl overflow-hidden',
              heightMap[height],
            )}
          >
            {/* Top chrome */}
            <div className="absolute top-0 left-0 right-0 h-px opacity-30"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)' }} />

            {/* Handle */}
            {showHandle && (
              <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
                <div className="w-10 h-1 rounded-full bg-[var(--border-hover)]" />
              </div>
            )}

            {/* Header */}
            {title && (
              <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border)] flex-shrink-0">
                <h3 className="text-base font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  {title}
                </h3>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}
                >
                  <X size={14} style={{ color: 'var(--text-muted)' }} />
                </motion.button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
