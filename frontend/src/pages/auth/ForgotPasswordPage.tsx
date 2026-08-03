import React, { useState } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { motion } from 'framer-motion';
import { useHistory } from 'react-router-dom';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import api from '../../services/api';

export default function ForgotPasswordPage() {
  const history = useHistory();
  const [email,   setEmail]   = useState('');
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [sent,    setSent]    = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) { setError('Enter a valid email address.'); return; }
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent style={{ '--background': 'var(--bg-0)' }}>
        <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
            className="w-full max-w-sm"
          >
            <button
              onClick={() => history.goBack()}
              className="flex items-center gap-1.5 mb-8 text-sm hover:opacity-70 transition-opacity"
              style={{ color: 'var(--text-muted)' }}
            >
              <ArrowLeft size={15} />
              Back
            </button>

            {!sent ? (
              <div className="glass-card p-7">
                <div
                  className="w-12 h-12 rounded-xl mb-5 flex items-center justify-center"
                  style={{ background: 'var(--glass-heavy)', border: '1px solid var(--border)' }}
                >
                  <Mail size={22} style={{ color: 'var(--silver)' }} />
                </div>
                <h1 className="text-xl font-bold tracking-tight mb-1" style={{ color: 'var(--text-primary)' }}>
                  Reset your melody
                </h1>
                <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                  We'll send you a link to set a new melody password.
                </p>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    label="Email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                    error={error}
                    leftIcon={<Mail size={15} />}
                    autoFocus
                  />
                  <Button type="submit" fullWidth size="lg" loading={loading}>
                    <Send size={16} className="mr-1.5" />
                    Send Reset Link
                  </Button>
                </form>
              </div>
            ) : (
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1,    opacity: 1 }}
                transition={{ type: 'spring', damping: 18 }}
                className="glass-card p-8 text-center"
              >
                <div className="text-4xl mb-4">📬</div>
                <h2 className="text-xl font-bold tracking-tight mb-2" style={{ color: 'var(--text-primary)' }}>
                  Email sent
                </h2>
                <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                  Check <strong style={{ color: 'var(--text-secondary)' }}>{email}</strong> for your reset link.
                </p>
                <Button variant="ghost" fullWidth onClick={() => history.replace('/login')}>
                  Back to Sign In
                </Button>
              </motion.div>
            )}
          </motion.div>
        </div>
      </IonContent>
    </IonPage>
  );
}
