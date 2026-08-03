import React, { useEffect, useState } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHistory } from 'react-router-dom';
import { ChevronLeft, Monitor, Smartphone, Trash2 } from 'lucide-react';
import { Skeleton } from '../../components/ui/LoadingSkeleton';
import Button from '../../components/ui/Button';
import Toast from '../../components/ui/Toast';
import { useUIStore } from '../../store/ui.store';
import api from '../../services/api';

interface Session {
  id: string; deviceInfo: string | null;
  ipAddress: string | null; lastUsedAt: string; isCurrent?: boolean;
}

function relTime(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const min  = Math.floor(diff / 60000);
  if (min < 1)   return 'Just now';
  if (min < 60)  return `${min}m ago`;
  const h = Math.floor(min / 60);
  if (h < 24)    return `${h}h ago`;
  return new Date(d).toLocaleDateString();
}

export default function SessionsPage() {
  const history = useHistory();
  const { showToast } = useUIStore() as any;
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    api.get('/auth/sessions').then(({ data }) => setSessions(data.data || [])).finally(() => setLoading(false));
  }, []);

  const revoke = async (id: string) => {
    try {
      await api.delete(`/auth/sessions/${id}`);
      setSessions((s) => s.filter((x) => x.id !== id));
      showToast('Session revoked', 'success');
    } catch { showToast('Failed', 'error'); }
  };

  const revokeAll = async () => {
    try {
      await api.delete('/auth/sessions');
      history.replace('/login');
    } catch { showToast('Failed', 'error'); }
  };

  return (
    <IonPage>
      <IonContent style={{ '--background': 'var(--bg-0)' }}>
        <div className="min-h-screen" style={{ background: 'var(--bg-0)' }}>
          <div
            className="flex items-center gap-3 px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-4"
            style={{ background: 'var(--bg-1)', borderBottom: '1px solid var(--border)' }}
          >
            <motion.button whileTap={{ scale: 0.88 }} onClick={() => history.goBack()}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
              <ChevronLeft size={18} style={{ color: 'var(--text-muted)' }} />
            </motion.button>
            <div>
              <h1 className="text-lg font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>Sessions</h1>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{sessions.length} active</p>
            </div>
          </div>

          <div className="px-5 pt-4 pb-24 space-y-2.5">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
              : (
                <AnimatePresence>
                  {sessions.map((s, i) => {
                    const mobile = /mobile|android|iphone/i.test(s.deviceInfo || '');
                    return (
                      <motion.div
                        key={s.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ delay: i * 0.04 }}
                        className="flex items-center gap-3.5 px-4 py-3.5 rounded-xl"
                        style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}
                      >
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: 'var(--glass-heavy)', border: '1px solid var(--border)' }}
                        >
                          {mobile
                            ? <Smartphone size={18} style={{ color: 'var(--silver)' }} />
                            : <Monitor    size={18} style={{ color: 'var(--silver)' }} />
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                              {s.deviceInfo || 'Unknown device'}
                            </p>
                            {s.isCurrent && (
                              <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(52,199,89,0.12)', color: 'rgba(52,199,89,0.9)', border: '1px solid rgba(52,199,89,0.2)' }}>
                                Current
                              </span>
                            )}
                          </div>
                          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                            {s.ipAddress || 'Unknown IP'} · {relTime(s.lastUsedAt)}
                          </p>
                        </div>
                        {!s.isCurrent && (
                          <motion.button
                            whileTap={{ scale: 0.88 }}
                            onClick={() => revoke(s.id)}
                            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                            style={{ background: 'rgba(255,69,58,0.08)', border: '1px solid rgba(255,69,58,0.18)' }}
                          >
                            <Trash2 size={15} style={{ color: 'rgba(255,100,90,0.85)' }} />
                          </motion.button>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )
            }

            {!loading && sessions.length > 1 && (
              <Button variant="danger" fullWidth onClick={revokeAll} className="mt-4">
                Sign Out All Devices
              </Button>
            )}
          </div>
        </div>
        <Toast />
      </IonContent>
    </IonPage>
  );
}
