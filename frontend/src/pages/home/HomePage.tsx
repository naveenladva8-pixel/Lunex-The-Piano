import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useHistory } from 'react-router-dom';
import {
  Phone, Video, MessageCircle, Image, Mail, Mic,
  FolderOpen, UtensilsCrossed, FileText, Calendar, Gift,
} from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import Avatar from '../../components/ui/Avatar';
import { useAuthStore } from '../../store/auth.store';
import { usePairStore } from '../../store/pair.store';
import api from '../../services/api';

const ROOMS = [
  { id: 'chat',        label: 'Chat',         icon: MessageCircle, path: '/chat',        color: '#A0A0B0' },
  { id: 'memories',   label: 'Memories',      icon: Image,         path: '/memories',    color: '#9090A0' },
  { id: 'letters',    label: 'Letters',        icon: Mail,          path: '/letters',     color: '#A8A0A0' },
  { id: 'voice-notes',label: 'Voice',          icon: Mic,           path: '/voice-notes', color: '#9AA0A8' },
  { id: 'files',      label: 'Files',          icon: FolderOpen,    path: '/files',       color: '#A0A8A0' },
  { id: 'fridge',     label: 'Fridge',         icon: UtensilsCrossed, path: '/fridge',   color: '#A8A8A0' },
  { id: 'notes',      label: 'Notes',          icon: FileText,      path: '/notes',       color: '#A0A4A8' },
  { id: 'calendar',   label: 'Calendar',       icon: Calendar,      path: '/calendar',    color: '#A4A0A8' },
  { id: 'wishlist',   label: 'Wishlist',       icon: Gift,          path: '/wishlist',    color: '#A8A0A4' },
];

const stagger = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.05 } },
};
const itemFade = {
  hidden:  { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.23, 1, 0.32, 1] } },
};

export default function HomePage() {
  const history   = useHistory();
  const { user }  = useAuthStore();
  const { pair, daysTogther } = usePairStore();
  const [events,  setEvents]  = useState<any[]>([]);

  useEffect(() => {
    api.get('/calendar/upcoming?days=7').then(({ data }) => setEvents(data.data || [])).catch(() => {});
  }, []);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' :
    hour < 17 ? 'Good afternoon' :
                'Good evening';

  const partner = pair ? (pair.requesterId === user?.id ? pair.owner : pair.requester) : null;

  const initiateCall = (type: 'VOICE' | 'VIDEO') => {
    api.post('/calls/initiate', { type }).then(({ data }) => {
      history.push(`/call?callId=${data.data.id}&type=${type}`);
    }).catch(() => {});
  };

  return (
    <AppLayout noPadding>
      <div className="min-h-screen" style={{ background: 'var(--bg-0)' }}>
        {/* Hero header */}
        <div
          className="pt-[calc(env(safe-area-inset-top)+24px)] pb-6 px-5"
          style={{
            background: 'linear-gradient(180deg, var(--bg-1) 0%, var(--bg-0) 100%)',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y:   0  }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-sm mb-0.5" style={{ color: 'var(--text-muted)' }}>
              {greeting}, {user?.displayName?.split(' ')[0]}
            </p>
            <h1 className="text-2xl font-bold tracking-tight gradient-text">
              {pair?.relationshipName || 'Your private world'}
            </h1>
          </motion.div>
        </div>

        <div className="px-4 pt-5 pb-32 space-y-5">
          {/* Partner card */}
          {partner && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y:  0  }}
              transition={{ delay: 0.06, duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
              className="glass-card p-5"
            >
              <div className="flex items-center gap-4">
                <Avatar
                  src={partner.avatarUrl}
                  name={partner.displayName}
                  size="xl"
                  online={partner.isOnline}
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-lg tracking-tight truncate" style={{ color: 'var(--text-primary)' }}>
                    {partner.displayName}
                  </p>
                  <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {partner.isOnline ? 'Online now' : 'Last seen recently'}
                  </p>
                  <div className="flex items-center gap-1 mt-2">
                    <span className="text-2xl font-bold tracking-tight gradient-text">{daysTogther}</span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>days together</span>
                  </div>
                </div>

                {/* Call buttons */}
                <div className="flex flex-col gap-2">
                  <motion.button
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => initiateCall('VOICE')}
                    className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{
                      background: 'rgba(255,255,255,0.07)',
                      border:     '1px solid var(--border)',
                    }}
                  >
                    <Phone size={18} style={{ color: 'var(--text-secondary)' }} />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => initiateCall('VIDEO')}
                    className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{
                      background: 'rgba(255,255,255,0.07)',
                      border:     '1px solid var(--border)',
                    }}
                  >
                    <Video size={18} style={{ color: 'var(--text-secondary)' }} />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Upcoming events */}
          {events.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y:  0  }}
              transition={{ delay: 0.12 }}
            >
              <p className="text-xs font-medium uppercase tracking-wider mb-2.5 px-1" style={{ color: 'var(--text-muted)' }}>
                Coming up
              </p>
              <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide -mx-1 px-1">
                {events.slice(0, 5).map((ev) => (
                  <motion.div
                    key={ev.id}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => history.push('/calendar')}
                    className="flex-shrink-0 px-4 py-3 rounded-xl cursor-pointer"
                    style={{
                      background:  'var(--glass)',
                      border:      '1px solid var(--border)',
                      minWidth:    '140px',
                    }}
                  >
                    <p className="text-xs font-medium mb-0.5 truncate" style={{ color: 'var(--text-primary)' }}>
                      {ev.title}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {new Date(ev.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Rooms grid */}
          <div>
            <p className="text-xs font-medium uppercase tracking-wider mb-3 px-1" style={{ color: 'var(--text-muted)' }}>
              Our rooms
            </p>
            <motion.div
              variants={stagger}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-3 gap-3"
            >
              {ROOMS.map((room) => (
                <motion.button
                  key={room.id}
                  variants={itemFade}
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => history.push(room.path)}
                  className="aspect-square rounded-xl flex flex-col items-center justify-center gap-2 transition-shadow"
                  style={{
                    background:  'var(--glass)',
                    border:      '1px solid var(--border)',
                    boxShadow:   '0 4px 16px rgba(0,0,0,0.25)',
                  }}
                >
                  <room.icon size={24} strokeWidth={1.5} color={room.color} />
                  <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                    {room.label}
                  </span>
                </motion.button>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
