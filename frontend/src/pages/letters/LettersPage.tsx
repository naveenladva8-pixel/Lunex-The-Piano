import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Clock, Send, Mail, ChevronRight } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { Skeleton } from '../../components/ui/LoadingSkeleton';
import Toast from '../../components/ui/Toast';
import { useUIStore } from '../../store/ui.store';
import api from '../../services/api';

interface Letter {
  id: string; subject: string; content: string;
  status: 'DRAFT' | 'SENT' | 'DELIVERED' | 'READ';
  scheduledFor?: string; createdAt: string;
  sender: { displayName: string; };
}

const STATUS_COLORS: Record<string, string> = {
  DRAFT:     'var(--text-disabled)',
  SENT:      'var(--silver)',
  DELIVERED: 'rgba(52,199,89,0.8)',
  READ:      'rgba(52,199,89,0.8)',
};

export default function LettersPage() {
  const { showToast } = useUIStore() as any;
  const [letters,  setLetters]  = useState<Letter[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [open,     setOpen]     = useState<Letter | null>(null);
  const [compose,  setCompose]  = useState(false);
  const [sending,  setSending]  = useState(false);
  const [form,     setForm]     = useState({ subject: '', content: '', scheduledFor: '' });

  useEffect(() => {
    api.get('/letters').then(({ data }) => setLetters(data.data || [])).finally(() => setLoading(false));
  }, []);

  const sendLetter = async () => {
    if (!form.subject || !form.content) return;
    setSending(true);
    try {
      const payload: any = { subject: form.subject, content: form.content };
      if (form.scheduledFor) payload.scheduledFor = new Date(form.scheduledFor).toISOString();
      const { data } = await api.post('/letters', payload);
      setLetters((l) => [data.data, ...l]);
      setCompose(false);
      setForm({ subject: '', content: '', scheduledFor: '' });
      showToast(form.scheduledFor ? 'Letter scheduled!' : 'Letter sent!', 'success');
    } catch { showToast('Failed to send letter', 'error'); }
    finally { setSending(false); }
  };

  return (
    <AppLayout title="Letters" noPadding
      headerRight={
        <Button size="sm" onClick={() => setCompose(true)} leftIcon={<Plus size={15} />}>
          Write
        </Button>
      }
    >
      <div className="px-4 pb-32 pt-3">
        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
          </div>
        ) : letters.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Mail size={40} className="mb-4 opacity-20" style={{ color: 'var(--silver)' }} />
            <p className="font-medium" style={{ color: 'var(--text-muted)' }}>No letters yet</p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-disabled)' }}>Write something heartfelt</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {letters.map((letter, i) => (
              <motion.button
                key={letter.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y:  0  }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setOpen(letter)}
                className="w-full flex items-center gap-4 px-4 py-4 rounded-xl text-left"
                style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}
              >
                {/* Wax seal */}
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-base flex-shrink-0 wax-seal-anim"
                  style={{
                    background:  'radial-gradient(circle, rgba(180,160,140,0.25) 0%, rgba(120,100,80,0.15) 100%)',
                    border:      '1px solid rgba(180,160,140,0.20)',
                  }}
                >
                  💌
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                    {letter.subject}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {letter.sender.displayName} · {new Date(letter.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: STATUS_COLORS[letter.status] }}>
                    {letter.status === 'DELIVERED' || letter.status === 'READ' ? 'Delivered' : letter.status}
                  </span>
                  {letter.scheduledFor && (
                    <div className="flex items-center gap-1">
                      <Clock size={10} style={{ color: 'var(--text-disabled)' }} />
                      <span className="text-[10px]" style={{ color: 'var(--text-disabled)' }}>
                        {new Date(letter.scheduledFor).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Letter viewer */}
      <Modal isOpen={!!open} onClose={() => setOpen(null)} title={open?.subject} size="lg">
        {open && (
          <div className="space-y-4">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              From {open.sender.displayName} · {new Date(open.createdAt).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
            <div
              className="p-5 rounded-xl leading-relaxed text-base whitespace-pre-wrap"
              style={{
                background:  'var(--glass)',
                border:      '1px solid var(--border)',
                color:       'var(--text-secondary)',
                fontFamily:  "'Georgia', serif",
                lineHeight:  '1.8',
              }}
            >
              {open.content}
            </div>
          </div>
        )}
      </Modal>

      {/* Compose modal */}
      <Modal isOpen={compose} onClose={() => setCompose(false)} title="Write a Letter"
        footer={
          <Button fullWidth loading={sending} onClick={sendLetter}
            leftIcon={form.scheduledFor ? <Clock size={15} /> : <Send size={15} />}
          >
            {form.scheduledFor ? 'Schedule' : 'Send Letter'}
          </Button>
        }
      >
        <div className="space-y-4">
          <Input
            label="Subject"
            placeholder="What's on your mind?"
            value={form.subject}
            onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
          />
          <div className="space-y-1.5">
            <label className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Your Letter
            </label>
            <textarea
              className="glass-input w-full px-4 py-3 text-sm resize-none outline-none"
              style={{ minHeight: '160px', lineHeight: '1.7', fontFamily: "'Georgia', serif" }}
              placeholder="Write from the heart…"
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              rows={6}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Schedule Delivery (optional)
            </label>
            <input
              type="datetime-local"
              className="glass-input w-full px-4 py-3 text-sm outline-none"
              value={form.scheduledFor}
              onChange={(e) => setForm((f) => ({ ...f, scheduledFor: e.target.value }))}
              style={{ colorScheme: 'dark' }}
            />
          </div>
        </div>
      </Modal>

      <Toast />
    </AppLayout>
  );
}
