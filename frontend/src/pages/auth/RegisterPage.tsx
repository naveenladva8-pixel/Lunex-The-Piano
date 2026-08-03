import React, { useState } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHistory } from 'react-router-dom';
import { Mail, User, ArrowRight, ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import api from '../../services/api';
import { useAuthStore } from '../../store/auth.store';

export default function RegisterPage() {
  const history = useHistory();
  const { setTokens, setUser, setAuthenticated } = useAuthStore();
  const [form,    setForm]    = useState({ email: '', displayName: '', username: '', password: '' });
  const [errors,  setErrors]  = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done,    setDone]    = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required.';
    if (form.displayName.trim().length < 2) e.displayName = 'At least 2 characters.';
    if (!form.username.match(/^[a-z0-9_]{3,20}$/)) e.username = 'Lowercase letters, numbers, underscores only (3-20 chars).';
    if (form.password.length < 8)           e.password = 'At least 8 characters.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      const { user, accessToken, refreshToken } = data.data;
      setTokens(accessToken, refreshToken);
      setUser(user);
      setAuthenticated(true);
      history.replace('/piano');
    } catch (err: any) {
      setErrors({ email: err.response?.data?.error || 'Registration failed.' });
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <IonPage>
        <IonContent style={{ '--background': 'var(--bg-0)' }}>
          <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 18 }}
              className="glass-card p-10 max-w-sm w-full"
            >
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 bg-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 size={32} className="text-emerald-400" />
              </div>
              <h2 className="text-xl font-bold tracking-tight mb-2" style={{ color: 'var(--text-primary)' }}>
                Check your inbox
              </h2>
              <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                We sent a verification link to <strong style={{ color: 'var(--text-secondary)' }}>{form.email}</strong>.
                Click it to activate your account.
              </p>
              <Button variant="ghost" fullWidth onClick={() => history.replace('/login')}>
                Back to Sign In
              </Button>
            </motion.div>
          </div>
        </IonContent>
      </IonPage>
    );
  }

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

            <div className="mb-7">
              <h1 className="text-3xl font-bold tracking-tight gradient-text">Create account</h1>
              <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
                Join Lunex and invite your partner
              </p>
            </div>

            <div className="glass-card p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={set('email')}
                  error={errors.email}
                  leftIcon={<Mail size={15} />}
                  autoComplete="email"
                />
                <Input
                  label="Display Name"
                  placeholder="How should we call you?"
                  value={form.displayName}
                  onChange={set('displayName')}
                  error={errors.displayName}
                  leftIcon={<User size={15} />}
                />
                <Input
                  label="Username"
                  placeholder="lowercase_only"
                  value={form.username}
                  onChange={set('username')}
                  error={errors.username}
                  leftIcon={<span className="text-sm" style={{ color: 'var(--text-disabled)' }}>@</span>}
                />
                <Input
                  label="Password"
                  type="password"
                  placeholder="Min. 8 characters"
                  value={form.password}
                  onChange={set('password')}
                  error={errors.password}
                  leftIcon={<Lock size={15} />}
                  autoComplete="new-password"
                />
                <Button type="submit" fullWidth size="lg" loading={loading} className="mt-2">
                  Create Account
                  <ArrowRight size={17} className="ml-1" />
                </Button>
              </form>

              <p className="text-center text-sm mt-5" style={{ color: 'var(--text-muted)' }}>
                Already have an account?{' '}
                <button
                  onClick={() => history.push('/login')}
                  className="font-semibold hover:opacity-80 transition-opacity"
                  style={{ color: 'var(--silver-bright)' }}
                >
                  Sign in
                </button>
              </p>
            </div>
          </motion.div>
        </div>
      </IonContent>
    </IonPage>
  );
}
