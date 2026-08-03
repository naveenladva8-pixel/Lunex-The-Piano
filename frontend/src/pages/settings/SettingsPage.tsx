import React, { useState } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHistory } from 'react-router-dom';
import {
  User, Shield, Palette, Bell, Heart,
  HardDrive, ChevronRight, LogOut, AlertTriangle, Piano,
} from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import Avatar from '../../components/ui/Avatar';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Toast from '../../components/ui/Toast';
import { useAuthStore } from '../../store/auth.store';
import { usePairStore } from '../../store/pair.store';
import { useUIStore } from '../../store/ui.store';
import api from '../../services/api';

const PIANO_THEMES = [
  { id: 'GRAND',         name: 'Grand' },
  { id: 'CRYSTAL',       name: 'Crystal' },
  { id: 'METALLIC',      name: 'Metallic' },
  { id: 'ROSE_GOLD',     name: 'Rose Gold' },
  { id: 'EBONY',         name: 'Ebony' },
  { id: 'VINTAGE',       name: 'Vintage' },
  { id: 'MOONLIGHT',     name: 'Moonlight' },
  { id: 'MINIMAL',       name: 'Minimal' },
  { id: 'NEON_SYNTH',    name: 'Neon Synth' },
];

interface RowProps {
  icon: React.ElementType;
  label: string;
  sub?: string;
  onClick: () => void;
  danger?: boolean;
}

function SettingRow({ icon: Icon, label, sub, onClick, danger }: RowProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left transition-colors hover:bg-[var(--glass-hover)] rounded-xl"
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: danger ? 'rgba(255,69,58,0.10)' : 'var(--glass-heavy)', border: '1px solid var(--border)' }}
      >
        <Icon size={16} style={{ color: danger ? 'rgba(255,100,90,0.9)' : 'var(--silver)' }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium" style={{ color: danger ? 'rgba(255,100,90,0.9)' : 'var(--text-primary)' }}>
          {label}
        </p>
        {sub && <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
      </div>
      <ChevronRight size={15} style={{ color: 'var(--text-disabled)', flexShrink: 0 }} />
    </motion.button>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-widest mb-2 px-1" style={{ color: 'var(--text-muted)' }}>
        {title}
      </p>
      <div className="rounded-xl overflow-hidden" style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
        {children}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const history     = useHistory();
  const { user, updateUser, logout } = useAuthStore();
  const { clearPair }               = usePairStore();
  const { showToast } = useUIStore() as any;

  const [themeModal,   setThemeModal]   = useState(false);
  const [endModal,     setEndModal]     = useState(false);
  const [endConfirm,   setEndConfirm]   = useState('');
  const [endLoading,   setEndLoading]   = useState(false);

  const pianoTheme = user?.settings?.pianoTheme || 'GRAND';

  const setPianoTheme = async (id: string) => {
    try {
      await api.patch('/users/settings', { pianoTheme: id });
      updateUser({ settings: { ...(user?.settings as any), pianoTheme: id } });
      showToast('Piano theme updated', 'success');
    } catch { showToast('Failed to update theme', 'error'); }
    setThemeModal(false);
  };

  const handleEndRelationship = async () => {
    if (endConfirm !== 'END') return;
    setEndLoading(true);
    try {
      await api.delete('/pair/end');
      clearPair();
      logout();
      history.replace('/login');
    } catch { showToast('Failed to end relationship', 'error'); }
    finally { setEndLoading(false); }
  };

  const handleLogout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    logout();
    history.replace('/login');
  };

  return (
    <AppLayout title="Settings" noPadding>
      <div className="px-4 pb-32 pt-4 space-y-5">
        {/* Profile header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y:  0  }}
          transition={{ duration: 0.28 }}
          className="glass-card p-5"
          onClick={() => history.push('/settings/profile')}
          style={{ cursor: 'pointer' }}
        >
          <div className="flex items-center gap-4">
            <Avatar src={user?.avatarUrl} name={user?.displayName} size="xl" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-lg tracking-tight truncate" style={{ color: 'var(--text-primary)' }}>
                {user?.displayName}
              </p>
              <p className="text-sm truncate" style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
            </div>
            <ChevronRight size={16} style={{ color: 'var(--text-disabled)' }} />
          </div>
        </motion.div>

        {/* Account */}
        <Section title="Account">
          <SettingRow icon={User}    label="Edit Profile"    sub="Name, avatar, bio"          onClick={() => history.push('/settings/profile')} />
          <div className="divider mx-4" />
          <SettingRow icon={Shield}  label="Active Sessions" sub="Manage your sign-ins"        onClick={() => history.push('/settings/sessions')} />
        </Section>

        {/* Appearance */}
        <Section title="Appearance">
          <SettingRow
            icon={Piano}
            label="Piano Theme"
            sub={PIANO_THEMES.find((t) => t.id === pianoTheme)?.name}
            onClick={() => setThemeModal(true)}
          />
          <div className="divider mx-4" />
          <SettingRow
            icon={Palette}
            label="Chat Wallpaper"
            sub="Background for your chat"
            onClick={() => history.push('/settings/wallpaper')}
          />
        </Section>

        {/* Pair */}
        <Section title="Your Pair">
          <SettingRow
            icon={Heart}
            label="Pair Settings"
            sub="Relationship name, pair code"
            onClick={() => history.push('/settings/pair')}
          />
          <div className="divider mx-4" />
          <SettingRow
            icon={HardDrive}
            label="Storage"
            sub="Media usage breakdown"
            onClick={() => history.push('/settings/storage')}
          />
        </Section>

        {/* Danger zone */}
        <Section title="Account Actions">
          <SettingRow icon={LogOut}       label="Sign Out"          onClick={handleLogout} />
          <div className="divider mx-4" />
          <SettingRow icon={AlertTriangle} label="End Relationship" sub="This cannot be undone" onClick={() => setEndModal(true)} danger />
        </Section>

        <p className="text-center text-xs pb-4" style={{ color: 'var(--text-disabled)' }}>
          Lunex v1.0.0 · Made with ♡
        </p>
      </div>

      {/* Piano theme modal */}
      <Modal isOpen={themeModal} onClose={() => setThemeModal(false)} title="Piano Theme">
        <div className="grid grid-cols-3 gap-2">
          {PIANO_THEMES.map((t) => (
            <motion.button
              key={t.id}
              whileTap={{ scale: 0.94 }}
              onClick={() => setPianoTheme(t.id)}
              className="rounded-xl p-3 text-center transition-all"
              style={{
                background:   pianoTheme === t.id ? 'rgba(200,200,200,0.12)' : 'var(--glass)',
                border:       `1px solid ${pianoTheme === t.id ? 'rgba(200,200,200,0.3)' : 'var(--border)'}`,
              }}
            >
              <p className="text-xs font-medium" style={{ color: pianoTheme === t.id ? 'var(--silver-bright)' : 'var(--text-muted)' }}>
                {t.name}
              </p>
            </motion.button>
          ))}
        </div>
      </Modal>

      {/* End relationship modal */}
      <Modal
        isOpen={endModal}
        onClose={() => { setEndModal(false); setEndConfirm(''); }}
        title="End Relationship"
      >
        <div className="space-y-4">
          <div
            className="flex items-center gap-3 p-3 rounded-xl"
            style={{ background: 'rgba(255,69,58,0.08)', border: '1px solid rgba(255,69,58,0.18)' }}
          >
            <AlertTriangle size={18} style={{ color: 'rgba(255,100,90,0.9)', flexShrink: 0 }} />
            <p className="text-sm" style={{ color: 'rgba(255,100,90,0.9)' }}>
              This permanently deletes all shared data.
            </p>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Type <strong style={{ color: 'var(--text-secondary)' }}>END</strong> to confirm.
          </p>
          <input
            className="glass-input w-full px-4 py-3 text-sm font-mono tracking-widest text-center"
            placeholder="END"
            value={endConfirm}
            onChange={(e) => setEndConfirm(e.target.value.toUpperCase())}
            maxLength={3}
          />
          <Button
            variant="danger"
            fullWidth
            loading={endLoading}
            disabled={endConfirm !== 'END'}
            onClick={handleEndRelationship}
          >
            End Relationship
          </Button>
        </div>
      </Modal>

      <Toast />
    </AppLayout>
  );
}
