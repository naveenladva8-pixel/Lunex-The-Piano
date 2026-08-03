import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, AlertCircle, Info } from 'lucide-react';
import { useUIStore } from '../../store/ui.store';

const ICONS = {
  success: <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />,
  error:   <XCircle     size={16} style={{ color: 'var(--color-error)', flexShrink: 0 }} />,
  warning: <AlertCircle size={16} style={{ color: 'var(--color-warning)', flexShrink: 0 }} />,
  info:    <Info        size={16} style={{ color: 'var(--silver-bright)', flexShrink: 0 }} />,
};

const COLORS = {
  success: 'border-emerald-500/25 bg-emerald-500/10',
  error:   'border-[rgba(255,69,58,0.25)] bg-[rgba(255,69,58,0.10)]',
  warning: 'border-[rgba(255,159,10,0.25)] bg-[rgba(255,159,10,0.10)]',
  info:    'border-[var(--border)] bg-[var(--glass)]',
};

export default function Toast() {
  const toast = useUIStore((s) => s.toast);

  return (
    <div className="fixed bottom-24 left-0 right-0 flex justify-center z-[500] px-5 pointer-events-none">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.message}
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{   opacity: 0, y: 8,   scale: 0.96 }}
            transition={{ type: 'spring', damping: 22, stiffness: 320 }}
            className={`
              flex items-center gap-3 px-4 py-3 rounded-xl
              border backdrop-blur-xl shadow-xl max-w-xs w-full pointer-events-auto
              ${COLORS[toast.type || 'info']}
            `}
          >
            {ICONS[toast.type || 'info']}
            <p className="text-sm font-medium leading-snug" style={{ color: 'var(--text-primary)' }}>
              {toast.message}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
