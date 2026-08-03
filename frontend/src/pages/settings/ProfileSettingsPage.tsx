import React, { useState, useRef } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { motion } from 'framer-motion';
import { useHistory } from 'react-router-dom';
import { ChevronLeft, Camera } from 'lucide-react';
import { useAuthStore } from '../../store/auth.store';
import { useUIStore } from '../../store/ui.store';
import Avatar from '../../components/ui/Avatar';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Toast from '../../components/ui/Toast';
import api from '../../services/api';

export default function ProfileSettingsPage() {
  const history = useHistory();
  const { user, updateUser } = useAuthStore();
  const { showToast } = useUIStore() as any;
  const fileRef = useRef<HTMLInputElement>(null);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio,         setBio]         = useState(user?.bio || '');
  const [preview,     setPreview]     = useState<string | null>(null);
  const [file,        setFile]        = useState<File | null>(null);
  const [loading,     setLoading]     = useState(false);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const save = async () => {
    setLoading(true);
    try {
      if (file) {
        const fd = new FormData(); fd.append('avatar', file);
        const { data } = await api.post('/users/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        updateUser({ avatarUrl: data.data.avatarUrl });
      }
      const { data } = await api.patch('/users/profile', { displayName, bio });
      updateUser(data.data);
      showToast('Profile updated', 'success');
      history.goBack();
    } catch { showToast('Failed to update', 'error'); }
    finally { setLoading(false); }
  };

  return (
    <IonPage>
      <IonContent style={{ '--background': 'var(--bg-0)' }}>
        <div className="min-h-screen" style={{ background: 'var(--bg-0)' }}>
          {/* Header */}
          <div
            className="flex items-center gap-3 px-5 pt-[calc(env(safe-area-inset-top)+16px)] pb-4"
            style={{ background: 'var(--bg-1)', borderBottom: '1px solid var(--border)' }}
          >
            <motion.button whileTap={{ scale: 0.88 }} onClick={() => history.goBack()}
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
              <ChevronLeft size={18} style={{ color: 'var(--text-muted)' }} />
            </motion.button>
            <h1 className="text-lg font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Edit Profile
            </h1>
          </div>

          <div className="px-5 pt-8 pb-24 space-y-6">
            {/* Avatar */}
            <div className="flex justify-center">
              <motion.div className="relative" whileTap={{ scale: 0.96 }} onClick={() => fileRef.current?.click()}>
                <Avatar src={preview || user?.avatarUrl} name={user?.displayName} size="2xl" />
                <div
                  className="absolute bottom-0 right-0 w-9 h-9 rounded-full flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg,#D4D4D4,#888)', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }}
                >
                  <Camera size={16} style={{ color: '#0A0A0A' }} />
                </div>
              </motion.div>
              <input type="file" accept="image/*" className="hidden" ref={fileRef} onChange={onFile} />
            </div>

            {/* Fields */}
            <div className="space-y-4">
              <Input label="Display Name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name" />
              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Bio</label>
                <textarea
                  className="glass-input w-full px-4 py-3 text-sm resize-none outline-none"
                  placeholder="Something about you…"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  maxLength={160}
                />
                <p className="text-right text-xs" style={{ color: 'var(--text-disabled)' }}>{bio.length}/160</p>
              </div>
              <div className="rounded-xl p-4" style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
                <p className="text-xs font-medium uppercase tracking-wider mb-1" style={{ color: 'var(--text-disabled)' }}>Email</p>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{user?.email}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-disabled)' }}>Cannot be changed</p>
              </div>
              <Button fullWidth size="lg" onClick={save} loading={loading}>Save Changes</Button>
            </div>
          </div>
        </div>
        <Toast />
      </IonContent>
    </IonPage>
  );
}
