import React from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { useLocation, useHistory } from 'react-router-dom';
import { motion } from 'framer-motion'; // motion kept for header back-button
import { Home, MessageCircle, Image, Grid3x3, Settings } from 'lucide-react';
import Dock from '../ui/Dock';
import Toast from '../ui/Toast';

interface AppLayoutProps {
  children:     React.ReactNode;
  title?:       string;
  showBack?:    boolean;
  headerRight?: React.ReactNode;
  noPadding?:   boolean;
  noNav?:       boolean;
}

const NAV_ITEMS = [
  { path: '/home',     icon: Home,           label: 'Home'     },
  { path: '/chat',     icon: MessageCircle,  label: 'Chat'     },
  { path: '/memories', icon: Image,          label: 'Memories' },
  { path: '/rooms',    icon: Grid3x3,        label: 'Rooms'    },
  { path: '/settings', icon: Settings,       label: 'Settings' },
];

export default function AppLayout({
  children, title, showBack, headerRight, noPadding, noNav,
}: AppLayoutProps) {
  const history  = useHistory();
  const location = useLocation();

  const dockItems = NAV_ITEMS.map((item) => ({
    icon:    <item.icon size={18} strokeWidth={location.pathname.startsWith(item.path) ? 2.2 : 1.6} />,
    label:   item.label,
    onClick: () => history.push(item.path),
    active:  location.pathname.startsWith(item.path),
  }));

  return (
    <IonPage style={{ background: 'var(--bg-0)' }}>
      <IonContent scrollY={true} style={{ '--background': 'var(--bg-0)' }}>
        {/* Header */}
        {(title !== undefined) && (
          <div
            className="sticky top-0 z-20 flex items-center gap-3 px-5 pt-[calc(env(safe-area-inset-top)+14px)] pb-4"
            style={{
              background:       'rgba(9,9,9,0.82)',
              backdropFilter:   'blur(20px)',
              borderBottom:     '1px solid var(--border)',
            }}
          >
            {showBack && (
              <motion.button
                whileTap={{ scale: 0.88 }}
                onClick={() => history.goBack()}
                className="w-8 h-8 rounded-lg flex items-center justify-center mr-1 flex-shrink-0"
                style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                  stroke="var(--text-muted)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6"/>
                </svg>
              </motion.button>
            )}
            <h1 className="flex-1 text-lg font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {title}
            </h1>
            {headerRight}
          </div>
        )}

        {/* Body */}
        <div
          className={noPadding ? '' : 'px-4 py-4'}
          style={{ paddingBottom: noNav ? 16 : 96 }}
        >
          {children}
        </div>
      </IonContent>

      {/* Bottom dock navigation */}
      {!noNav && (
        <div
          className="fixed bottom-0 left-0 right-0 z-30 flex items-end justify-center"
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom), 8px)', height: 88 }}
        >
          <Dock
            items={dockItems}
            panelHeight={58}
            baseItemSize={44}
            magnification={64}
            distance={160}
            dockHeight={200}
          />
        </div>
      )}

      <Toast />
    </IonPage>
  );
}
