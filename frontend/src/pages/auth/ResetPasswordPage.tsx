import React, { useState } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useHistory } from 'react-router-dom';
import { ChevronLeft, CheckCircle2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import api from '../../services/api';

const NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C5', 'D5', 'E5', 'F5', 'G5'];

export default function ResetPasswordPage() {
  const history  = useHistory();
  const location = useLocation();
  const token    = new URLSearchParams(location.search).get('token');

  const [melody,   setMelody]   = useState<string[]>([]);
  const [loading,  setLoading]  = useState(false);
  const [success,  setSuccess]  = useState(false);
  const [error,    setError]    = useState('');

  const addNote = (note: string) => {
    if (melody.length >= 10) return;
    setMelody((prev) => [...prev, note]);
    setError('');
  };

  const submit = async () => {
    if (melody.length < 5) { setError('Play at least 5 notes'); return; }
    setLoading(true);
    try {
      await api.post('/auth/reset-melody', { token, melody });
      setSuccess(true);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Invalid or expired link');
    } finally { setLoading(false); }
  };

  return (
    <IonPage>
      <IonContent style={{ '--background': 'var(--bg-0)' }}>
        <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-0)' }}>
          {/* Ambient */}
          <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[400px] h-[280px] pointer-events-none" style={{ background: 'radial-gradient(ellipse, rgba(160,160,180,0.05) 0%, transparent 70%)', filter: 'blur(40px)' }} />

          {/* Header */}
          <div className="flex items-center gap-3 px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-4" style={{ background: 'var(--bg-1)', borderBottom: '1px solid var(--border)' }}>
            <motion.button whileTap={{ scale: 0.88 }} onClick={() => history.replace('/login')}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
              <ChevronLeft size={18} style={{ color: 'var(--text-muted)' }} />
            </motion.button>
            <div>
              <h1 className="text-lg font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>Set New Melody</h1>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>5–10 notes</p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {success ? (
              <motion.div key="ok" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-5">
                <CheckCircle2 size={52} style={{ color: 'rgba(52,199,89,0.9)' }} />
                <div>
                  <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Melody Updated</p>
                  <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>You can now unlock Lunex with your new melody.</p>
                </div>
                <Button onClick={() => history.replace('/login')}>Go to Sign In</Button>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col px-5 pt-6 pb-8 gap-6">
                {/* Note display */}
                <div className="rounded-2xl p-4 min-h-[80px] flex flex-wrap gap-2 items-start" style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
                  <AnimatePresence>
                    {melody.map((n, i) => (
                      <motion.div
                        key={i}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', damping: 15, stiffness: 400 }}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold"
                        style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid var(--border)', color: 'var(--silver-bright)' }}
                      >
                        {n}
                      </motion.div>
                    ))}
                    {melody.length === 0 && (
                      <p className="text-sm w-full text-center mt-2" style={{ color: 'var(--text-disabled)' }}>Tap notes below to compose your melody</p>
                    )}
                  </AnimatePresence>
                </div>

                {/* Note grid */}
                <div className="grid grid-cols-6 gap-2">
                  {NOTES.map((note) => (
                    <motion.button
                      key={note}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => addNote(note)}
                      disabled={melody.length >= 10}
                      className="py-3 rounded-xl text-sm font-bold"
                      style={{
                        background: 'var(--glass)',
                        border: '1px solid var(--border)',
                        color: 'var(--text-primary)',
                        opacity: melody.length >= 10 ? 0.4 : 1,
                      }}
                    >
                      {note}
                    </motion.button>
                  ))}
                </div>

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-sm text-center" style={{ color: 'rgba(255,69,58,0.9)' }}>
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>

                <div className="flex gap-3 mt-auto">
                  <Button variant="ghost" onClick={() => setMelody([])} disabled={melody.length === 0}>Clear</Button>
                  <Button fullWidth loading={loading} disabled={melody.length < 5} onClick={submit}>Confirm Melody</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </IonContent>
    </IonPage>
  );
}
