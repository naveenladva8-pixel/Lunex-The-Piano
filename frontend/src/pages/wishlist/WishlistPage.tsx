import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Gift, CheckCircle2, Circle, Star, EyeOff } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/LoadingSkeleton';
import Toast from '../../components/ui/Toast';
import { useUIStore } from '../../store/ui.store';
import api from '../../services/api';

interface WishItem {
  id: string; title: string; description?: string; url?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH'; isPurchased: boolean;
  isHidden: boolean; createdAt: string;
}

const PRIORITY_COLORS: Record<string, string> = {
  LOW:    'var(--text-disabled)',
  MEDIUM: 'var(--silver)',
  HIGH:   'rgba(255,200,80,0.85)',
};

const PRIORITY_STARS: Record<string, number> = { LOW: 1, MEDIUM: 2, HIGH: 3 };

type TabFilter = 'ALL' | 'MINE' | 'PARTNER';

export default function WishlistPage() {
  const { showToast } = useUIStore() as any;
  const [items,   setItems]   = useState<WishItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState<TabFilter>('ALL');
  const [add,     setAdd]     = useState(false);
  const [sending, setSending] = useState(false);
  const [form,    setForm]    = useState<{ title: string; description: string; url: string; priority: 'LOW' | 'MEDIUM' | 'HIGH'; isHidden: boolean }>({ title: '', description: '', url: '', priority: 'MEDIUM', isHidden: false });

  useEffect(() => {
    api.get('/wishlist').then(({ data }) => setItems(data.data || [])).finally(() => setLoading(false));
  }, []);

  const addItem = async () => {
    if (!form.title.trim()) return;
    setSending(true);
    try {
      const { data } = await api.post('/wishlist', form);
      setItems((i) => [data.data, ...i]);
      setAdd(false);
      setForm({ title: '', description: '', url: '', priority: 'MEDIUM', isHidden: false });
      showToast('Added to wishlist', 'success');
    } catch { showToast('Failed to add', 'error'); }
    finally { setSending(false); }
  };

  const togglePurchased = async (id: string) => {
    await api.patch(`/wishlist/${id}/purchase`);
    setItems((i) => i.map((x) => x.id === id ? { ...x, isPurchased: !x.isPurchased } : x));
  };

  const displayed = items; // backend already filters hidden items from partner

  return (
    <AppLayout title="Wishlist" noPadding
      headerRight={
        <Button size="sm" onClick={() => setAdd(true)} leftIcon={<Plus size={15} />}>Add</Button>
      }
    >
      <div className="px-4 pb-32 pt-3">
        {loading ? (
          <div className="space-y-2.5">
            {[1,2,3].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
          </div>
        ) : displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Gift size={40} className="mb-4 opacity-20" style={{ color: 'var(--silver)' }} />
            <p className="font-medium" style={{ color: 'var(--text-muted)' }}>Your wishlist is empty</p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-disabled)' }}>Add things you'd love to have</p>
          </div>
        ) : (
          <div className="space-y-2">
            {displayed.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y:  0  }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3 px-4 py-3.5 rounded-xl"
                style={{
                  background:   item.isPurchased ? 'rgba(255,255,255,0.03)' : 'var(--glass)',
                  border:       '1px solid var(--border)',
                  opacity:      item.isPurchased ? 0.6 : 1,
                }}
              >
                <button onClick={() => togglePurchased(item.id)} className="flex-shrink-0">
                  {item.isPurchased
                    ? <CheckCircle2 size={20} className="text-emerald-400" />
                    : <Circle size={20} style={{ color: 'var(--text-disabled)' }} />
                  }
                </button>
                <div className="flex-1 min-w-0">
                  <p
                    className="text-sm font-medium truncate"
                    style={{
                      color:          'var(--text-primary)',
                      textDecoration: item.isPurchased ? 'line-through' : 'none',
                    }}
                  >
                    {item.title}
                  </p>
                  {item.description && (
                    <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                      {item.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {item.isHidden && <EyeOff size={13} style={{ color: 'var(--text-disabled)' }} />}
                  <div className="flex">
                    {Array.from({ length: PRIORITY_STARS[item.priority] }).map((_, idx) => (
                      <Star key={idx} size={12} fill="currentColor" style={{ color: PRIORITY_COLORS[item.priority] }} />
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={add} onClose={() => setAdd(false)} title="Add to Wishlist"
        footer={<Button fullWidth loading={sending} onClick={addItem} leftIcon={<Gift size={15} />}>Add Item</Button>}
      >
        <div className="space-y-4">
          <Input
            label="Item"
            placeholder="What do you want?"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
          <Input
            label="Description (optional)"
            placeholder="More details…"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <Input
            label="Link (optional)"
            placeholder="https://…"
            value={form.url}
            onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
          />
          <div>
            <label className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Priority</label>
            <div className="flex gap-2 mt-2">
              {(['LOW', 'MEDIUM', 'HIGH'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setForm((f) => ({ ...f, priority: p }))}
                  className="flex-1 py-2 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    background: form.priority === p ? 'rgba(255,255,255,0.10)' : 'var(--glass)',
                    border:     `1px solid ${form.priority === p ? 'var(--border-focus)' : 'var(--border)'}`,
                    color:      form.priority === p ? 'var(--text-primary)' : 'var(--text-disabled)',
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <div
              className="relative w-10 h-6 rounded-full transition-colors"
              style={{ background: form.isHidden ? 'rgba(168,168,168,0.3)' : 'var(--glass)', border: '1px solid var(--border)' }}
              onClick={() => setForm((f) => ({ ...f, isHidden: !f.isHidden }))}
            >
              <motion.div
                animate={{ x: form.isHidden ? 18 : 2 }}
                transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                className="absolute top-0.5 w-5 h-5 rounded-full"
                style={{ background: 'var(--silver)' }}
              />
            </div>
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Hidden from partner</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>They won't see this item</p>
            </div>
          </label>
        </div>
      </Modal>

      <Toast />
    </AppLayout>
  );
}
