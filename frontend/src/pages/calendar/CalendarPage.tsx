import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Calendar } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Toast from '../../components/ui/Toast';
import { useUIStore } from '../../store/ui.store';
import api from '../../services/api';

interface CalEvent {
  id: string; title: string; startDate: string;
  type: string; description?: string;
}

const EVENT_DOTS: Record<string, string> = {
  ANNIVERSARY: 'var(--silver-mid)',
  BIRTHDAY:    'rgba(255,200,80,0.8)',
  DATE:        'rgba(200,180,255,0.8)',
  REMINDER:    'var(--silver-dim)',
  OTHER:       'var(--silver-dim)',
};

const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function CalendarPage() {
  const { showToast } = useUIStore() as any;
  const now        = new Date();
  const [year,  setYear]  = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [add, setAdd]     = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm]   = useState({ title: '', startDate: '', type: 'DATE', description: '' });

  useEffect(() => {
    api.get(`/calendar?year=${year}&month=${month + 1}`)
      .then(({ data }) => setEvents(data.data || [])).catch(() => {});
  }, [year, month]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay    = new Date(year, month, 1).getDay();

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); };

  const eventsOn = (day: number) => events.filter((e) => {
    const d = new Date(e.startDate);
    return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
  });

  const selectedEvents = selected ? eventsOn(selected) : [];

  const saveEvent = async () => {
    if (!form.title || !form.startDate) return;
    setSaving(true);
    try {
      const { data } = await api.post('/calendar', { ...form, startDate: new Date(form.startDate).toISOString() });
      setEvents((ev) => [...ev, data.data]);
      setAdd(false); setForm({ title: '', startDate: '', type: 'DATE', description: '' });
      showToast('Event added', 'success');
    } catch { showToast('Failed to add event', 'error'); }
    finally { setSaving(false); }
  };

  return (
    <AppLayout title="Calendar" noPadding
      headerRight={
        <Button size="sm" onClick={() => setAdd(true)} leftIcon={<Plus size={15} />}>Add</Button>
      }
    >
      <div className="px-4 pb-32 pt-3">
        {/* Month nav */}
        <div className="flex items-center justify-between mb-4">
          <motion.button whileTap={{ scale: 0.88 }} onClick={prevMonth}
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
            <ChevronLeft size={16} style={{ color: 'var(--text-muted)' }} />
          </motion.button>
          <p className="text-base font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            {MONTHS[month]} {year}
          </p>
          <motion.button whileTap={{ scale: 0.88 }} onClick={nextMonth}
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
            <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
          </motion.button>
        </div>

        {/* Calendar grid */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}
        >
          {/* Day headers */}
          <div className="grid grid-cols-7 border-b" style={{ borderColor: 'var(--border)' }}>
            {DAYS.map((d) => (
              <div key={d} className="py-2 text-center text-xs font-medium" style={{ color: 'var(--text-disabled)' }}>
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7">
            {Array.from({ length: startDay }).map((_, i) => <div key={`e${i}`} className="p-2 min-h-[44px]" />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day  = i + 1;
              const dots = eventsOn(day);
              const isToday = now.getDate() === day && now.getMonth() === month && now.getFullYear() === year;
              const isSel   = selected === day;
              return (
                <motion.button
                  key={day}
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setSelected(isSel ? null : day)}
                  className="flex flex-col items-center gap-1 p-2 min-h-[44px] relative transition-colors"
                  style={{
                    background: isSel ? 'rgba(255,255,255,0.08)' : undefined,
                  }}
                >
                  <span
                    className="text-sm w-7 h-7 flex items-center justify-center rounded-full font-medium"
                    style={{
                      background: isToday ? 'linear-gradient(135deg,#D4D4D4,#888)' : 'transparent',
                      color:      isToday ? '#0A0A0A' : isSel ? 'var(--text-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    {day}
                  </span>
                  {dots.length > 0 && (
                    <div className="flex gap-0.5">
                      {dots.slice(0,3).map((e) => (
                        <div key={e.id} className="w-1 h-1 rounded-full" style={{ background: EVENT_DOTS[e.type] || 'var(--silver-dim)' }} />
                      ))}
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Selected day events */}
        <AnimatePresence>
          {selected && selectedEvents.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="mt-4 space-y-2"
            >
              <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                {MONTHS[month]} {selected}
              </p>
              {selectedEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl"
                  style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}
                >
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: EVENT_DOTS[ev.type] || 'var(--silver-dim)' }}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{ev.title}</p>
                    {ev.description && <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{ev.description}</p>}
                  </div>
                  <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-disabled)' }}>
                    {ev.type}
                  </span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Modal isOpen={add} onClose={() => setAdd(false)} title="Add Event"
        footer={<Button fullWidth loading={saving} onClick={saveEvent} leftIcon={<Calendar size={15} />}>Add Event</Button>}
      >
        <div className="space-y-4">
          <Input
            label="Title"
            placeholder="Event name"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
          <div>
            <label className="text-xs font-medium uppercase tracking-wider block mb-1.5" style={{ color: 'var(--text-muted)' }}>Date & Time</label>
            <input
              type="datetime-local"
              className="glass-input w-full px-4 py-3 text-sm outline-none"
              value={form.startDate}
              onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
              style={{ colorScheme: 'dark' }}
            />
          </div>
          <div>
            <label className="text-xs font-medium uppercase tracking-wider block mb-1.5" style={{ color: 'var(--text-muted)' }}>Type</label>
            <div className="grid grid-cols-3 gap-2">
              {['DATE','ANNIVERSARY','BIRTHDAY','REMINDER','OTHER'].map((t) => (
                <button
                  key={t}
                  onClick={() => setForm((f) => ({ ...f, type: t }))}
                  className="py-2 rounded-lg text-xs font-medium"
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
          <Input
            label="Description (optional)"
            placeholder="Details…"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </div>
      </Modal>
      <Toast />
    </AppLayout>
  );
}
