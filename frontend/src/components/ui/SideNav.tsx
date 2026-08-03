import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHistory, useLocation } from 'react-router-dom';
import {
  Home, MessageCircle, Mail, Refrigerator, Calendar,
  Gift, FileText, Mic, Image, FolderOpen, Settings, X,
} from 'lucide-react';
import AnimatedList, { AnimatedListItem } from './AnimatedList';
import { useAuthStore } from '../../store/auth.store';
import { usePairStore } from '../../store/pair.store';

const NAV_ITEMS: (AnimatedListItem & { path: string })[] = [
  { label: 'Home',        icon: <Home size={16} />,          path: '/home' },
  { label: 'Chat',        icon: <MessageCircle size={16} />, path: '/chat' },
  { label: 'Letters',     icon: <Mail size={16} />,          path: '/letters' },
  { label: 'Fridge',      icon: <Refrigerator size={16} />,  path: '/fridge' },
  { label: 'Calendar',    icon: <Calendar size={16} />,      path: '/calendar' },
  { label: 'Wishlist',    icon: <Gift size={16} />,          path: '/wishlist' },
  { label: 'Notes',       icon: <FileText size={16} />,      path: '/notes' },
  { label: 'Voice Notes', icon: <Mic size={16} />,           path: '/voice-notes' },
  { label: 'Memories',    icon: <Image size={16} />,         path: '/memories' },
  { label: 'Files',       icon: <FolderOpen size={16} />,    path: '/files' },
  { label: 'Settings',    icon: <Settings size={16} />,      path: '/settings' },
];

export default function SideNav() {
  const history  = useHistory();
  const location = useLocation();
  const { isAuthenticated, isPianoUnlocked } = useAuthStore();
  const { pair } = usePairStore();
  const [open, setOpen] = useState(false);

  const activeIndex = NAV_ITEMS.findIndex(item => location.pathname.startsWith(item.path));

  const handleSelect = useCallback((item: AnimatedListItem & { path?: string }, index: number) => {
    const nav = NAV_ITEMS[index];
    if (nav) { history.push(nav.path); setOpen(false); }
  }, [history]);

  if (!isAuthenticated || !isPianoUnlocked) return null;

  return (
    <>
      {/* Hover trigger strip */}
      <div
        className="fixed left-0 top-0 bottom-0 z-[200]"
        style={{ width: open ? '0' : '20px' }}
        onMouseEnter={() => setOpen(true)}
        onTouchStart={() => setOpen(true)}
      />

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 z-[210]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }}
              onClick={() => setOpen(false)}
            />

            {/* Panel */}
            <motion.div
              className="fixed left-0 top-0 bottom-0 z-[220] flex flex-col"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              style={{
                width: 240,
                background: 'var(--bg-1)',
                borderRight: '1px solid var(--border)',
                boxShadow: '8px 0 40px rgba(0,0,0,0.5)',
              }}
              onMouseLeave={() => setOpen(false)}
            >
              {/* Header */}
              <div
                className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+20px)] pb-5"
                style={{ borderBottom: '1px solid var(--border)' }}
              >
                <div>
                  <h2 className="text-lg font-bold tracking-tight gradient-text">Lunex</h2>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-disabled)' }}>
                    {pair ? 'You & your partner' : 'A private world for two'}
                  </p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-xl flex items-center justify-center transition-opacity hover:opacity-60"
                  style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}
                >
                  <X size={14} style={{ color: 'var(--text-muted)' }} />
                </button>
              </div>

              {/* Nav list */}
              <div className="flex-1 overflow-hidden py-3">
                <AnimatedList
                  items={NAV_ITEMS}
                  onItemSelect={handleSelect as any}
                  activeIndex={activeIndex}
                  showGradients={true}
                  enableArrowNavigation={open}
                  displayScrollbar={false}
                />
              </div>

              {/* Footer */}
              <div
                className="px-4 py-4"
                style={{ borderTop: '1px solid var(--border)' }}
              >
                <p className="text-xs text-center" style={{ color: 'var(--text-disabled)' }}>
                  Hover left edge to open
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
