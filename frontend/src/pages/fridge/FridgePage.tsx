import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Toast from '../../components/ui/Toast';
import { useUIStore } from '../../store/ui.store';
import { getSocket } from '../../services/socket';
import api from '../../services/api';

interface FridgeNote {
  id: string; content: string; type: string;
  color: string; posX: number; posY: number; createdAt: string;
}

const NOTE_COLORS = ['#2A2A30','#2A2E2A','#2E2A2A','#2A2E34','#302A2E','#2A2C2E'];
const NOTE_TYPES  = ['NOTE','REMINDER','GROCERY','RECIPE','LOVE','FUN'];

export default function FridgePage() {
  const { showToast } = useUIStore() as any;
  const [notes,   setNotes]   = useState<FridgeNote[]>([]);
  const [add,     setAdd]     = useState(false);
  const [saving,  setSaving]  = useState(false);
  const [form,    setForm]    = useState({ content: '', type: 'NOTE', color: NOTE_COLORS[0] });
  const [drag,    setDrag]    = useState<string | null>(null);

  useEffect(() => {
    api.get('/fridge').then(({ data }) => setNotes(data.data || [])).catch(() => {});
    const socket = getSocket();
    socket.on('fridge:note_created',  (n: FridgeNote) => setNotes((p) => [n, ...p.filter((x) => x.id !== n.id)]));
    socket.on('fridge:note_updated',  (n: FridgeNote) => setNotes((p) => p.map((x) => x.id === n.id ? n : x)));
    socket.on('fridge:note_deleted',  ({ id }: any)   => setNotes((p) => p.filter((x) => x.id !== id)));
    return () => {
      socket.off('fridge:note_created');
      socket.off('fridge:note_updated');
      socket.off('fridge:note_deleted');
    };
  }, []);

  const createNote = async () => {
    if (!form.content.trim()) return;
    setSaving(true);
    try {
      const { data } = await api.post('/fridge', { ...form, posX: Math.random() * 60 + 5, posY: Math.random() * 60 + 5 });
      setNotes((n) => [data.data, ...n]);
      setAdd(false); setForm({ content: '', type: 'NOTE', color: NOTE_COLORS[0] });
    } catch { showToast('Failed to add note', 'error'); }
    finally { setSaving(false); }
  };

  const deleteNote = async (id: string) => {
    await api.delete(`/fridge/${id}`).catch(() => {});
    setNotes((n) => n.filter((x) => x.id !== id));
  };

  const handleDragEnd = async (id: string, posX: number, posY: number) => {
    setNotes((n) => n.map((x) => x.id === id ? { ...x, posX, posY } : x));
    await api.patch(`/fridge/${id}`, { posX, posY }).catch(() => {});
    setDrag(null);
  };

  return (
    <AppLayout title="Fridge" noPadding
      headerRight={<Button size="sm" onClick={() => setAdd(true)} leftIcon={<Plus size={15} />}>Add</Button>}
    >
      <div
        className="relative overflow-hidden"
        style={{ minHeight: 'calc(100vh - 160px)', background: 'var(--bg-1)' }}
      >
        {notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <UtensilsCrossed size={36} className="mb-3 opacity-20" style={{ color: 'var(--silver)' }} />
            <p className="font-medium" style={{ color: 'var(--text-muted)' }}>Your fridge is empty</p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-disabled)' }}>Add sticky notes, reminders and lists</p>
          </div>
        ) : (
          <AnimatePresence>
            {notes.map((note) => (
              <motion.div
                key={note.id}
                drag
                dragMomentum={false}
                onDragStart={() => setDrag(note.id)}
                onDragEnd={(_, info) => {
                  const el = document.querySelector('.fridge-surface') as HTMLElement;
                  const rect = el?.getBoundingClientRect();
                  if (rect) {
                    const x = ((info.point.x - rect.left) / rect.width) * 100;
                    const y = ((info.point.y - rect.top) / rect.height) * 100;
                    handleDragEnd(note.id, Math.max(2, Math.min(85, x)), Math.max(2, Math.min(85, y)));
                  }
                }}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                whileDrag={{ scale: 1.05, zIndex: 50, rotate: 1 }}
                style={{
                  position:  'absolute',
                  left:      `${note.posX}%`,
                  top:       `${note.posY}%`,
                  zIndex:    drag === note.id ? 50 : 1,
                  cursor:    'grab',
                }}
              >
                <div
                  className="w-36 rounded-xl p-3 shadow-lg"
                  style={{
                    background:  note.color,
                    border:      '1px solid rgba(255,255,255,0.08)',
                    boxShadow:   '0 6px 20px rgba(0,0,0,0.4)',
                  }}
                >
                  <div className="flex items-start justify-between gap-1 mb-2">
                    <span className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'var(--text-disabled)' }}>
                      {note.type}
                    </span>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}
                      className="opacity-40 hover:opacity-80 transition-opacity"
                    >
                      <Trash2 size={11} style={{ color: 'var(--text-muted)' }} />
                    </button>
                  </div>
                  <p className="text-sm leading-snug" style={{ color: 'var(--text-secondary)', wordBreak: 'break-word' }}>
                    {note.content}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
        <div className="fridge-surface absolute inset-0 pointer-events-none" />
      </div>

      <Modal isOpen={add} onClose={() => setAdd(false)} title="Add to Fridge"
        footer={<Button fullWidth loading={saving} onClick={createNote}>Add Note</Button>}
      >
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium uppercase tracking-wider block mb-1.5" style={{ color: 'var(--text-muted)' }}>Content</label>
            <textarea
              className="glass-input w-full px-4 py-3 text-sm resize-none outline-none"
              placeholder="What's on the fridge?"
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              rows={3}
            />
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wider block mb-2" style={{ color: 'var(--text-muted)' }}>Type</label>
            <div className="grid grid-cols-3 gap-2">
              {NOTE_TYPES.map((t) => (
                <button key={t} onClick={() => setForm((f) => ({ ...f, type: t }))}
                  className="py-1.5 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: form.type === t ? 'rgba(255,255,255,0.10)' : 'var(--glass)',
                    border:     `1px solid ${form.type === t ? 'var(--border-focus)' : 'var(--border)'}`,
                    color:      form.type === t ? 'var(--text-primary)' : 'var(--text-disabled)',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wider block mb-2" style={{ color: 'var(--text-muted)' }}>Color</label>
            <div className="flex gap-2">
              {NOTE_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setForm((f) => ({ ...f, color: c }))}
                  className="w-8 h-8 rounded-lg border-2 transition-all"
                  style={{
                    background:   c,
                    borderColor:  form.color === c ? 'var(--silver)' : 'transparent',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </Modal>
      <Toast />
    </AppLayout>
  );
}
