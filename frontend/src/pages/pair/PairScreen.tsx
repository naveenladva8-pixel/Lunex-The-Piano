import React, { useState, useEffect } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHistory } from 'react-router-dom';
import { Copy, RefreshCw, Send, CheckCircle2, X, Link2 } from 'lucide-react';
import { usePairStore } from '../../store/pair.store';
import { useUIStore } from '../../store/ui.store';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Toast from '../../components/ui/Toast';
import api from '../../services/api';

interface PendingRequest { id: string; requester: { displayName: string; avatarUrl?: string; email?: string; } }

export default function PairScreen() {
  const history = useHistory();
  const { pairCode, setPairCode } = usePairStore();
  const { showToast } = useUIStore() as any;
  const [tab,        setTab]      = useState<'mine' | 'enter'>('mine');
  const [code,       setCode]     = useState('');
  const [codeError,  setCodeError]= useState('');
  const [sending,    setSending]  = useState(false);
  const [regen,      setRegen]    = useState(false);
  const [pending,    setPending]  = useState<PendingRequest[]>([]);
  const [modal,      setModal]    = useState<PendingRequest | null>(null);

  useEffect(() => {
    api.get('/pair/code').then(({ data }) => setPairCode(data.data.code)).catch(() => {});
    api.get('/pair/requests').then(({ data }) => setPending(data.data || [])).catch(() => {});
  }, []);

  const copyCode = () => {
    if (pairCode) { navigator.clipboard.writeText(pairCode); showToast('Pair code copied!', 'success'); }
  };

  const regenerate = async () => {
    setRegen(true);
    try {
      const { data } = await api.post('/pair/code/regenerate');
      setPairCode(data.data.code);
      showToast('New code generated', 'success');
    } catch { showToast('Failed to regenerate', 'error'); }
    finally { setRegen(false); }
  };

  const sendRequest = async () => {
    if (!code.trim()) { setCodeError('Enter a pair code'); return; }
    setSending(true);
    try {
      await api.post('/pair/request', { pairCode: code.trim() });
      showToast('Pair request sent!', 'success');
      setCode('');
    } catch (e: any) {
      setCodeError(e.response?.data?.error || 'Invalid code');
    } finally { setSending(false); }
  };

  const respond = async (id: string, accept: boolean) => {
    try {
      await api.post(`/pair/requests/${id}/respond`, { accept });
      setPending((p) => p.filter((x) => x.id !== id));
      setModal(null);
      if (accept) history.replace('/home');
      else showToast('Request declined', 'info');
    } catch { showToast('Something went wrong', 'error'); }
  };

  return (
    <IonPage>
      <IonContent style={{ '--background': 'var(--bg-0)' }}>
        <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-0)' }}>
          {/* Header */}
          <div
            className="pt-[calc(env(safe-area-inset-top)+24px)] pb-6 px-5"
            style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-1)' }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight gradient-text">Pair Up</h1>
                <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                  Connect with your partner
                </p>
              </div>
              {pending.length > 0 && (
                <motion.button
                  whileTap={{ scale: 0.93 }}
                  onClick={() => setModal(pending[0])}
                  className="relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium"
                  style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}
                >
                  <Link2 size={15} style={{ color: 'var(--silver)' }} />
                  <span style={{ color: 'var(--text-secondary)' }}>Requests</span>
                  <span
                    className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, #D4D4D4, #888)', color: '#0A0A0A' }}
                  >
                    {pending.length}
                  </span>
                </motion.button>
              )}
            </div>

            {/* Tabs */}
            <div
              className="flex gap-1 mt-5 p-1 rounded-xl"
              style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}
            >
              {(['mine', 'enter'] as const).map((t) => (
                <motion.button
                  key={t}
                  onClick={() => setTab(t)}
                  className="flex-1 py-2 rounded-lg text-sm font-medium relative transition-colors"
                  style={{ color: tab === t ? 'var(--text-primary)' : 'var(--text-disabled)' }}
                >
                  {tab === t && (
                    <motion.div
                      layoutId="tab-pill"
                      className="absolute inset-0 rounded-lg"
                      style={{ background: 'var(--glass-heavy)', border: '1px solid var(--border-hover)' }}
                      transition={{ type: 'spring', damping: 26, stiffness: 340 }}
                    />
                  )}
                  <span className="relative z-10">
                    {t === 'mine' ? 'My Code' : 'Enter Code'}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 px-5 py-8">
            <AnimatePresence mode="wait">
              {tab === 'mine' ? (
                <motion.div
                  key="mine"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x:   0  }}
                  exit={{   opacity: 0, x:  12  }}
                  transition={{ duration: 0.22 }}
                  className="space-y-4"
                >
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    Share this code with your partner so they can send you a pair request.
                  </p>

                  {/* Code display */}
                  <div
                    className="rounded-2xl p-6 text-center"
                    style={{
                      background:  'var(--glass)',
                      border:      '1px solid var(--border)',
                      boxShadow:   '0 8px 32px rgba(0,0,0,0.3)',
                    }}
                  >
                    <p className="text-xs font-medium uppercase tracking-widest mb-3" style={{ color: 'var(--text-disabled)' }}>
                      Your Pair Code
                    </p>
                    <p
                      className="text-3xl font-bold tracking-[0.18em] mb-5 select-all"
                      style={{ color: 'var(--silver-bright)', fontVariantNumeric: 'tabular-nums' }}
                    >
                      {pairCode || '——————'}
                    </p>
                    <div className="flex gap-3 justify-center">
                      <Button variant="ghost" size="sm" onClick={copyCode} leftIcon={<Copy size={14} />}>
                        Copy
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        loading={regen}
                        onClick={regenerate}
                        leftIcon={<RefreshCw size={14} className={regen ? 'animate-spin' : ''} />}
                      >
                        Regenerate
                      </Button>
                    </div>
                  </div>

                  <p className="text-xs text-center" style={{ color: 'var(--text-disabled)' }}>
                    Codes are single-use. Once paired, you're permanently connected.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="enter"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x:  0 }}
                  exit={{   opacity: 0, x: -12 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-4"
                >
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                    Enter your partner's pair code to send them a connection request.
                  </p>

                  <div
                    className="rounded-2xl p-6 space-y-4"
                    style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}
                  >
                    <Input
                      label="Partner's Code"
                      placeholder="LNXx-xxxx"
                      value={code}
                      onChange={(e) => { setCode(e.target.value.toUpperCase()); setCodeError(''); }}
                      error={codeError}
                      leftIcon={<Link2 size={15} />}
                      maxLength={9}
                      autoCapitalize="characters"
                    />
                    <Button
                      fullWidth
                      size="lg"
                      loading={sending}
                      onClick={sendRequest}
                      leftIcon={<Send size={16} />}
                    >
                      Send Request
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Pending request modal */}
        <Modal
          isOpen={!!modal}
          onClose={() => setModal(null)}
          title="Pair Request"
        >
          {modal && (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <Avatar src={modal.requester.avatarUrl} name={modal.requester.displayName} size="xl" />
                <div>
                  <p className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>
                    {modal.requester.displayName}
                  </p>
                  {modal.requester.email && <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{modal.requester.email}</p>}
                </div>
              </div>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                This person wants to pair with you. Once accepted, you'll share a private world together.
              </p>
              <div className="flex gap-3">
                <Button variant="danger" fullWidth onClick={() => respond(modal.id, false)} leftIcon={<X size={15} />}>
                  Decline
                </Button>
                <Button fullWidth onClick={() => respond(modal.id, true)} leftIcon={<CheckCircle2 size={15} />}>
                  Accept
                </Button>
              </div>
            </div>
          )}
        </Modal>

        <Toast />
      </IonContent>
    </IonPage>
  );
}
