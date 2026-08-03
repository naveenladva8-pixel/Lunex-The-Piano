import React, { useState } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { motion } from 'framer-motion';
import { useHistory } from 'react-router-dom';
import { ChevronLeft, Copy, RefreshCw, Heart, Calendar } from 'lucide-react';
import { usePairStore } from '../../store/pair.store';
import { useAuthStore } from '../../store/auth.store';
import { useUIStore } from '../../store/ui.store';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Toast from '../../components/ui/Toast';
import api from '../../services/api';

export default function PairSettingsPage() {
  const history = useHistory();
  const { pair, pairCode, daysTogther, setPair, setPairCode } = usePairStore();
  const { user } = useAuthStore();
  const { showToast } = useUIStore() as any;
  const partner = pair ? (pair.requesterId === user?.id ? pair.owner : pair.requester) : null;
  const [relName,  setRelName]  = useState(pair?.relationshipName || '');
  const [saving,   setSaving]   = useState(false);
  const [regen,    setRegen]    = useState(false);

  const copy = () => { if (pairCode) { navigator.clipboard.writeText(pairCode); showToast('Copied!', 'success'); } };

  const regenerate = async () => {
    setRegen(true);
    try { const { data } = await api.post('/pair/regenerate'); setPairCode(data.data.code); showToast('New code generated', 'success'); }
    catch { showToast('Failed', 'error'); }
    finally { setRegen(false); }
  };

  const saveRelName = async () => {
    setSaving(true);
    try { const { data } = await api.patch('/pair/relationship-name', { name: relName }); setPair({ ...pair!, relationshipName: data.data.name }); showToast('Updated', 'success'); }
    catch { showToast('Failed', 'error'); }
    finally { setSaving(false); }
  };

  function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
      <div>
        <p className="text-xs font-medium uppercase tracking-widest mb-2 px-1" style={{ color: 'var(--text-muted)' }}>{title}</p>
        <div className="rounded-xl overflow-hidden" style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
          {children}
        </div>
      </div>
    );
  }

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
            <h1 className="text-lg font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>Pair Settings</h1>
          </div>

          <div className="px-5 pt-4 pb-24 space-y-5">
            {/* Partner */}
            {partner && (
              <Section title="Partner">
                <div className="p-4 flex items-center gap-4">
                  <Avatar src={partner.avatarUrl} name={partner.displayName} size="lg" online={partner.isOnline} />
                  <div>
                    <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{partner.displayName}</p>
                  </div>
                </div>
              </Section>
            )}

            {/* Days together */}
            <Section title="Together Since">
              <div className="p-4 flex items-center gap-3">
                <Calendar size={18} style={{ color: 'var(--silver)' }} />
                <div>
                  <p className="text-2xl font-bold tracking-tight gradient-text">{daysTogther} days</p>
                  {pair?.togetherSince && (
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      Since {new Date(pair.togetherSince).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                  )}
                </div>
              </div>
            </Section>

            {/* Relationship name */}
            <div>
              <p className="text-xs font-medium uppercase tracking-widest mb-2 px-1" style={{ color: 'var(--text-muted)' }}>Relationship Name</p>
              <div className="rounded-xl p-4 space-y-3" style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
                <Input
                  leftIcon={<Heart size={15} />}
                  value={relName}
                  onChange={(e) => setRelName(e.target.value)}
                  placeholder="e.g. Us Forever, Our World…"
                />
                <Button fullWidth size="sm" loading={saving} disabled={relName === pair?.relationshipName} onClick={saveRelName}>
                  Save Name
                </Button>
              </div>
            </div>

            {/* Pair code */}
            {pairCode && (
              <Section title="Your Pair Code">
                <div className="p-4">
                  <p className="text-2xl font-bold tracking-[0.15em] mb-3" style={{ color: 'var(--silver-bright)', fontVariantNumeric: 'tabular-nums' }}>
                    {pairCode}
                  </p>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={copy} leftIcon={<Copy size={13} />}>Copy</Button>
                    <Button variant="ghost" size="sm" loading={regen} onClick={regenerate} leftIcon={<RefreshCw size={13} className={regen ? 'animate-spin' : ''} />}>
                      Regenerate
                    </Button>
                  </div>
                </div>
              </Section>
            )}
          </div>
        </div>
        <Toast />
      </IonContent>
    </IonPage>
  );
}
