import React from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MessageCircle, Image, Mail, Mic, FolderOpen,
  UtensilsCrossed, FileText, Calendar, Gift,
} from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import Toast from '../../components/ui/Toast';

const ROOMS = [
  { id: 'chat',        label: 'Chat',        sub: 'Real-time messages',    icon: MessageCircle, path: '/chat',        color: 'rgba(160,160,176,0.12)' },
  { id: 'memories',   label: 'Memories',     sub: 'Photos & videos',       icon: Image,         path: '/memories',    color: 'rgba(144,144,160,0.12)' },
  { id: 'letters',    label: 'Letters',      sub: 'Long-form writing',     icon: Mail,          path: '/letters',     color: 'rgba(168,160,160,0.12)' },
  { id: 'voice-notes',label: 'Voice Notes',  sub: 'Audio recordings',      icon: Mic,           path: '/voice-notes', color: 'rgba(154,160,168,0.12)' },
  { id: 'files',      label: 'Files',        sub: 'Shared documents',      icon: FolderOpen,    path: '/files',       color: 'rgba(160,168,160,0.12)' },
  { id: 'fridge',     label: 'Fridge',       sub: 'Sticky notes & lists',  icon: UtensilsCrossed, path: '/fridge',   color: 'rgba(168,168,160,0.12)' },
  { id: 'notes',      label: 'Shared Notes', sub: 'Collaborative editor',  icon: FileText,      path: '/notes',       color: 'rgba(160,164,168,0.12)' },
  { id: 'calendar',   label: 'Calendar',     sub: 'Events & reminders',    icon: Calendar,      path: '/calendar',    color: 'rgba(164,160,168,0.12)' },
  { id: 'wishlist',   label: 'Wishlist',     sub: 'Shared desires',        icon: Gift,          path: '/wishlist',    color: 'rgba(168,160,164,0.12)' },
];

const container = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.05 } },
};
const item = {
  hidden:  { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.23, 1, 0.32, 1] } },
};

export default function RoomsPage() {
  const history = useHistory();

  return (
    <AppLayout title="Our Rooms" noPadding>
      <div className="px-4 pb-32 pt-4">
        <motion.div
          variants={container}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 gap-2.5"
        >
          {ROOMS.map((room) => (
            <motion.button
              key={room.id}
              variants={item}
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => history.push(room.path)}
              className="flex items-center gap-4 p-4 rounded-xl text-left transition-all"
              style={{
                background:   'var(--glass)',
                border:       '1px solid var(--border)',
              }}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: room.color, border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <room.icon size={20} strokeWidth={1.6} style={{ color: 'var(--silver-mid)' }} />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  {room.label}
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{room.sub}</p>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="var(--text-disabled)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6"/>
              </svg>
            </motion.button>
          ))}
        </motion.div>
      </div>
      <Toast />
    </AppLayout>
  );
}
