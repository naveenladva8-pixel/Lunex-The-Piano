import React, { useEffect, useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Check, Users } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import Toast from '../../components/ui/Toast';
import { useAuthStore } from '../../store/auth.store';
import { getSocket } from '../../services/socket';
import api from '../../services/api';

export default function NotesPage() {
  const { user } = useAuthStore();
  const [content,  setContent]  = useState('');
  const [status,   setStatus]   = useState<'idle' | 'saving' | 'saved'>('idle');
  const [partnerEditing, setPartnerEditing] = useState(false);
  const saveTimer = useRef<NodeJS.Timeout | null>(null);
  const socketRef = useRef(getSocket());

  useEffect(() => {
    api.get('/notes/shared').then(({ data }) => setContent(data.data?.content || ''));
    const socket = socketRef.current;
    socket.on('notes:updated', ({ content: c, userId }: any) => {
      if (userId !== user?.id) { setContent(c); setPartnerEditing(true); setTimeout(() => setPartnerEditing(false), 2000); }
    });
    return () => { socket.off('notes:updated'); };
  }, [user?.id]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setContent(val);
    setStatus('saving');
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        await api.put('/notes/shared', { content: val });
        socketRef.current.emit('notes:update', { content: val });
        setStatus('saved');
        setTimeout(() => setStatus('idle'), 2000);
      } catch { setStatus('idle'); }
    }, 600);
  }, []);

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;

  return (
    <AppLayout
      title="Shared Notes"
      noPadding
      headerRight={
        <div className="flex items-center gap-2">
          {partnerEditing && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1.5 px-2 py-1 rounded-lg"
              style={{ background: 'rgba(52,199,89,0.10)', border: '1px solid rgba(52,199,89,0.2)' }}
            >
              <Users size={12} className="text-emerald-400" />
              <span className="text-xs text-emerald-400">Partner editing</span>
            </motion.div>
          )}
          {status === 'saving' && (
            <span className="text-xs" style={{ color: 'var(--text-disabled)' }}>Saving…</span>
          )}
          {status === 'saved' && (
            <div className="flex items-center gap-1">
              <Check size={13} className="text-emerald-400" />
              <span className="text-xs text-emerald-400">Saved</span>
            </div>
          )}
        </div>
      }
    >
      <div className="px-4 pb-4 pt-3 flex flex-col" style={{ minHeight: 'calc(100vh - 140px)' }}>
        <textarea
          className="flex-1 w-full outline-none resize-none text-base leading-relaxed bg-transparent"
          style={{
            color:       'var(--text-secondary)',
            fontFamily:  "'Inter', system-ui, sans-serif",
            minHeight:   '400px',
          }}
          placeholder="Start writing together… changes sync in real time."
          value={content}
          onChange={handleChange}
        />
        <div className="flex items-center justify-end gap-4 pt-4 border-t border-[var(--border)]">
          <span className="text-xs" style={{ color: 'var(--text-disabled)' }}>{wordCount} words</span>
          <span className="text-xs" style={{ color: 'var(--text-disabled)' }}>{charCount} chars</span>
        </div>
      </div>
      <Toast />
    </AppLayout>
  );
}
