import React, { useEffect, useState } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { motion } from 'framer-motion';
import { useHistory, useLocation } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import api from '../../services/api';

export default function VerifyEmailPage() {
  const history  = useHistory();
  const location = useLocation();
  const token    = new URLSearchParams(location.search).get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    if (!token) { setStatus('error'); return; }
    api.get(`/auth/verify-email/${token}`)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <IonPage>
      <IonContent style={{ '--background': 'var(--bg-0)' }}>
        <div className="min-h-screen flex flex-col items-center justify-center px-6" style={{ background: 'var(--bg-0)' }}>
          <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[400px] h-[300px] rounded-full pointer-events-none" style={{ background: 'radial-gradient(ellipse, rgba(180,180,180,0.04) 0%, transparent 70%)', filter: 'blur(40px)' }} />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-sm"
          >
            <div className="text-center mb-10">
              <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'var(--glass)', border: '1px solid var(--border)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
                <span className="text-2xl">🌙</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight gradient-text">Lunex</h1>
            </div>

            <div className="rounded-2xl p-8 text-center" style={{ background: 'var(--glass)', border: '1px solid var(--border)', boxShadow: '0 10px 40px rgba(0,0,0,0.35)' }}>
              {status === 'loading' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                  <Loader2 size={40} className="mx-auto animate-spin" style={{ color: 'var(--silver)' }} />
                  <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>Verifying your email…</p>
                </motion.div>
              )}

              {status === 'success' && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
                  <CheckCircle2 size={44} className="mx-auto" style={{ color: 'rgba(52,199,89,0.9)' }} />
                  <div>
                    <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Email Verified</p>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Your account is now active. Sign in to continue.</p>
                  </div>
                  <Button fullWidth onClick={() => history.replace('/login')}>Sign In</Button>
                </motion.div>
              )}

              {status === 'error' && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
                  <XCircle size={44} className="mx-auto" style={{ color: 'rgba(255,69,58,0.9)' }} />
                  <div>
                    <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Link Invalid</p>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>This link has expired or is incorrect. Request a new one.</p>
                  </div>
                  <Button fullWidth variant="ghost" onClick={() => history.replace('/login')}>Back to Sign In</Button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </IonContent>
    </IonPage>
  );
}
