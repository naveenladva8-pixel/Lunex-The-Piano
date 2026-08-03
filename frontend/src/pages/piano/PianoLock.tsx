import React, { useState, useCallback, useRef, useEffect } from 'react';
import { IonPage } from '@ionic/react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { useLocation, useHistory } from 'react-router-dom';
import { Piano } from '../../components/piano/Piano';
import { useAuthStore } from '../../store/auth.store';
import { PianoTheme } from '../../types';
import api from '../../services/api';

const SWIPE_THRESHOLD = 80;
const SETUP_SEQUENCE  = ['right', 'right', 'left', 'left', 'left'];
const AUTO_SUBMIT_MS  = 900;

type Mode =
  | 'idle'
  | 'setup_create'
  | 'setup_confirm'
  | 'setup_change_current'
  | 'setup_change_new'
  | 'setup_change_confirm';

export default function PianoLockPage() {
  const { user, accessToken, setPianoUnlocked, setTokens, setUser, setAuthenticated, melodySetupComplete } =
    useAuthStore();
  const history  = useHistory();
  const location = useLocation<{ email?: string; password?: string }>();
  const email    = user?.email ?? location.state?.email ?? '';
  const password = location.state?.password ?? '';

  const [notes,       setNotes]       = useState<string[]>([]);
  const [mode,        setMode]        = useState<Mode>('idle');
  const [checking,    setChecking]    = useState(false);
  const [error,       setError]       = useState('');
  const [unlocked,    setUnlocked]    = useState(false);
  const [firstMelody, setFirstMelody] = useState<string[]>([]);
  const [swipeBuf,    setSwipeBuf]    = useState<string[]>([]);

  const controls      = useAnimation();
  const autoSubmitRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tx = useRef(0);
  const ty = useRef(0);

  const theme: PianoTheme = (user?.settings?.pianoTheme ?? 'GRAND') as PianoTheme;
  const noteCount = user?.melodyPassword?.noteCount ?? null;

  /* ── Lock portrait on mount, unlock on leave ── */
  useEffect(() => {
    try { (screen.orientation as any)?.lock?.('portrait'); } catch {}
    return () => { try { (screen.orientation as any)?.unlock?.(); } catch {} };
  }, []);

  const clear = () => {
    setNotes([]);
    setError('');
    if (autoSubmitRef.current) clearTimeout(autoSubmitRef.current);
  };

  const isSetup = mode.startsWith('setup');

  /* ── verify melody (login mode) ── */
  const verifyLogin = useCallback(async (played: string[]) => {
    if (played.length < 5 || checking) return;
    setChecking(true);
    try {
      const { data } = await api.post('/auth/login', { email, melodyNotes: played });
      setTokens(data.data.accessToken, data.data.refreshToken);
      setUser(data.data.user);
      setAuthenticated(true);
      setPianoUnlocked(true);
      setUnlocked(true);
      // Brief "found" moment, then navigate
      setTimeout(() => history.replace('/chat'), 1400);
    } catch {
      // Wrong melody — silently clear and let them try again, no error shown
      setNotes([]);
    } finally {
      setChecking(false);
    }
  }, [email, checking]);

  /* ── note handler ── */
  const onNote = useCallback((note: string) => {
    if (isSetup) {
      setNotes((p) => (p.length >= 10 ? p : [...p, note]));
      setError('');
      return;
    }

    const target = noteCount ?? 10;
    setNotes((prev) => {
      const next = prev.length >= target * 2 ? prev.slice(1).concat(note) : [...prev, note];
      if (autoSubmitRef.current) clearTimeout(autoSubmitRef.current);
      if (noteCount !== null) {
        if (next.length >= noteCount) {
          const toSubmit = next.slice(-noteCount);
          autoSubmitRef.current = setTimeout(() => verifyLogin(toSubmit), AUTO_SUBMIT_MS);
        }
      } else {
        if (next.length >= 5) {
          autoSubmitRef.current = setTimeout(() => verifyLogin(next), AUTO_SUBMIT_MS);
        }
      }
      return next;
    });
  }, [isSetup, verifyLogin, noteCount]);

  /* clear timer on unmount */
  useEffect(() => () => { if (autoSubmitRef.current) clearTimeout(autoSubmitRef.current); }, []);

  /* ── swipe to enter setup ── */
  const enterSetup = () => { setMode(melodySetupComplete ? 'setup_change_current' : 'setup_create'); clear(); };
  const onTouchStart = (e: React.TouchEvent) => { tx.current = e.touches[0].clientX; ty.current = e.touches[0].clientY; };
  const onTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - tx.current;
    const dy = e.changedTouches[0].clientY - ty.current;
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dy) > Math.abs(dx)) return;
    const dir  = dx > 0 ? 'right' : 'left';
    const next = [...swipeBuf, dir].slice(-SETUP_SEQUENCE.length);
    setSwipeBuf(next);
    if (JSON.stringify(next) === JSON.stringify(SETUP_SEQUENCE)) { enterSetup(); setSwipeBuf([]); }
  };

  /* ── setup confirm ── */
  const confirmSetup = async () => {
    if (notes.length < 5) { setError('At least 5 notes'); return; }

    if (mode === 'setup_create') { setFirstMelody([...notes]); clear(); setMode('setup_confirm'); return; }

    if (mode === 'setup_confirm') {
      if (JSON.stringify(firstMelody) !== JSON.stringify(notes)) {
        setError("Doesn't match"); setMode('setup_create'); clear(); return;
      }
      setChecking(true);
      try {
        if (accessToken) {
          await api.post('/auth/melody/setup', { notes });
        } else {
          if (!password) { setError('Go back and enter password'); setChecking(false); return; }
          const { data } = await api.post('/auth/melody/setup-initial', { email, password, notes });
          setTokens(data.data.accessToken, data.data.refreshToken);
          setUser(data.data.user);
          setAuthenticated(true);
        }
        useAuthStore.getState().setMelodySetupComplete(true);
        setPianoUnlocked(true);
        setUnlocked(true);
        setTimeout(() => history.replace('/chat'), 1400);
      } catch (e: any) {
        setError(e.response?.data?.error ?? 'Failed');
      } finally { setChecking(false); }
      return;
    }

    if (mode === 'setup_change_current') { setFirstMelody([...notes]); clear(); setMode('setup_change_new'); return; }
    if (mode === 'setup_change_new')     { setFirstMelody([...notes]); clear(); setMode('setup_change_confirm'); return; }

    if (mode === 'setup_change_confirm') {
      setChecking(true);
      try {
        await api.put('/auth/melody/change', { currentNotes: firstMelody, newNotes: notes });
        setMode('idle'); clear();
      } catch (e: any) {
        setError(e.response?.data?.error ?? 'Incorrect melody');
      } finally { setChecking(false); }
    }
  };

  const cancelSetup = () => { setMode('idle'); clear(); };

  return (
    <IonPage>
      <div
        className="fixed inset-0 flex flex-col overflow-hidden"
        style={{ background: 'var(--bg-0)' }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Ambient glow */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 60% 35% at 50% 0%, rgba(168,168,168,0.04) 0%, transparent 70%)' }} />

        {/* "melody has been found~" overlay */}
        <AnimatePresence>
          {unlocked && (
            <motion.div
              className="absolute inset-0 z-50 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ background: 'rgba(9,9,9,0.85)', backdropFilter: 'blur(20px)' }}
            >
              <motion.p
                initial={{ opacity: 0, scale: 0.85, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', damping: 18, stiffness: 240 }}
                className="text-2xl font-semibold tracking-wide gradient-text"
              >
                melody has been found~
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top section */}
        <div className="flex-1 flex flex-col items-center justify-center gap-5 px-6 pt-safe">
          <motion.h1
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className="text-4xl font-extrabold tracking-tight gradient-text"
          >
            Lunex
          </motion.h1>

          <motion.div animate={controls} className="flex flex-col items-center gap-4">
            {/* Setup mode UI */}
            <AnimatePresence>
              {isSetup && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-4"
                >
                  <div className="flex gap-1.5 flex-wrap justify-center min-h-[20px]">
                    {Array.from({ length: Math.min(notes.length, 10) }).map((_, i) => (
                      <motion.span
                        key={i}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', damping: 14, stiffness: 400 }}
                        className="w-2 h-2 rounded-full"
                        style={{ background: 'var(--silver-mid)' }}
                      />
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <button onClick={clear} className="btn-ghost px-4 py-2 text-sm">Clear</button>
                    <button onClick={confirmSetup} disabled={checking || notes.length < 5} className="btn-primary px-6 py-2 text-sm">
                      {checking
                        ? <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin block" />
                        : 'Confirm'
                      }
                    </button>
                  </div>
                  <button onClick={cancelSetup} className="text-xs hover:opacity-60 transition-opacity" style={{ color: 'var(--text-disabled)' }}>
                    Cancel
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Spinner while auto-verifying */}
            <AnimatePresence>
              {checking && !isSetup && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <span className="w-5 h-5 border-2 border-white/10 border-t-white/40 rounded-full animate-spin block" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Setup errors only */}
          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs font-medium"
                style={{ color: 'var(--color-error)' }}
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Password login link */}
        {!isSetup && (
          <div className="flex justify-center pb-2">
            <button
              onClick={() => history.push('/login')}
              className="text-xs hover:opacity-70 transition-opacity"
              style={{ color: 'var(--text-disabled)' }}
            >
              Use password instead
            </button>
          </div>
        )}

        {/* Piano */}
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring', damping: 24, stiffness: 220 }}
          style={{
            background:     'rgba(10,11,14,0.90)',
            backdropFilter: 'blur(24px)',
            borderTop:      '1px solid var(--border)',
            paddingTop:     '20px',
            paddingBottom:  'max(20px, env(safe-area-inset-bottom))',
          }}
        >
          <div className="flex justify-center px-3">
            <Piano
              onNotePlay={onNote}
              highlightedNotes={[]}
              theme={theme}
              octaves={2}
              startOctave={3}
            />
          </div>
        </motion.div>
      </div>
    </IonPage>
  );
}
