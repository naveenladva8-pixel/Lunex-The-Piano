import React, { useState } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { motion } from 'framer-motion';
import { useHistory } from 'react-router-dom';
import { User, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { useAuthStore } from '../../store/auth.store';
import api from '../../services/api';

export default function LoginPage() {
  const history = useHistory();
  const { setTokens, setUser, setAuthenticated, setPianoUnlocked } = useAuthStore();

  const [identifier, setIdentifier] = useState('');
  const [password,   setPassword]   = useState('');
  const [showPass,   setShowPass]   = useState(false);
  const [error,      setError]      = useState('');
  const [loading,    setLoading]    = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) { setError('Enter your username or email.'); return; }
    if (!password)           { setError('Enter your password.'); return; }

    setLoading(true); setError('');
    try {
      const { data } = await api.post('/auth/login/password', { identifier: identifier.trim(), password });
      setTokens(data.data.accessToken, data.data.refreshToken);
      setUser(data.data.user);
      setAuthenticated(true);
      setPianoUnlocked(true);
      history.replace('/chat');
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Invalid credentials. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent style={{ '--background': 'var(--bg-0)' }}>
        <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12">

          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y:   0 }}
            transition={{ duration: 0.36, ease: [0.23, 1, 0.32, 1] }}
            className="mb-12 text-center"
          >
            <div
              className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg,rgba(255,255,255,0.08) 0%,rgba(255,255,255,0.03) 100%)',
                border: '1px solid var(--border)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
              }}
            >
              <span style={{ fontSize: 28 }}>🌙</span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight gradient-text">Lunex</h1>
            <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>A private world for two</p>
          </motion.div>

          {/* Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y:  0 }}
            transition={{ delay: 0.1, duration: 0.34, ease: [0.23, 1, 0.32, 1] }}
            className="w-full max-w-sm"
          >
            <div className="glass-card p-7">
              <h2 className="text-xl font-semibold tracking-tight mb-1" style={{ color: 'var(--text-primary)' }}>
                Sign in
              </h2>
              <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                Use your username or email with your password
              </p>

              <form onSubmit={handleLogin} className="space-y-4">
                <Input
                  label="Username or Email"
                  placeholder="username or you@email.com"
                  value={identifier}
                  onChange={(e) => { setIdentifier(e.target.value); setError(''); }}
                  leftIcon={<User size={16} />}
                  autoComplete="username"
                  autoFocus
                />
                <div className="relative">
                  <Input
                    type={showPass ? 'text' : 'password'}
                    label="Password"
                    placeholder="Your password"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(''); }}
                    leftIcon={<Lock size={16} />}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-[34px] p-1"
                    style={{ color: 'var(--text-disabled)' }}
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                {error && (
                  <p className="text-xs font-medium" style={{ color: 'var(--color-error)' }}>{error}</p>
                )}

                <Button type="submit" fullWidth size="lg" loading={loading} className="mt-2">
                  Sign in
                  <ArrowRight size={17} className="ml-1" />
                </Button>
              </form>

              <div className="divider my-5" />

              <div className="space-y-3 text-center">
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Prefer your melody?{' '}
                  <button
                    onClick={() => history.push('/piano')}
                    className="font-semibold hover:opacity-80 transition-opacity"
                    style={{ color: 'var(--silver-bright)' }}
                  >
                    Use piano
                  </button>
                </p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Don't have an account?{' '}
                  <button
                    onClick={() => history.push('/register')}
                    className="font-semibold hover:opacity-80 transition-opacity"
                    style={{ color: 'var(--silver-bright)' }}
                  >
                    Sign up
                  </button>
                </p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Forgot password?{' '}
                  <button
                    onClick={() => history.push('/forgot-password')}
                    className="hover:opacity-80 transition-opacity"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Reset it
                  </button>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </IonContent>
    </IonPage>
  );
}
