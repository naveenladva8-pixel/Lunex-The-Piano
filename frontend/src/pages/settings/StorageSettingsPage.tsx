import React, { useEffect, useState } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { motion } from 'framer-motion';
import { useHistory } from 'react-router-dom';
import { ChevronLeft, Image, Film, Mic, FileText } from 'lucide-react';
import Toast from '../../components/ui/Toast';
import api from '../../services/api';

interface StorageInfo { totalBytes: number; images: number; videos: number; audio: number; documents: number; }

function fmt(b: number) {
  if (b < 1024)       return `${b} B`;
  if (b < 1048576)    return `${(b/1024).toFixed(1)} KB`;
  if (b < 1073741824) return `${(b/1048576).toFixed(1)} MB`;
  return `${(b/1073741824).toFixed(2)} GB`;
}

const LIMIT = 5 * 1024 * 1024 * 1024;

export default function StorageSettingsPage() {
  const history = useHistory();
  const [info,    setInfo]    = useState<StorageInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/storage').then(({ data }) => setInfo(data.data)).catch(() => setInfo({ totalBytes: 0, images: 0, videos: 0, audio: 0, documents: 0 })).finally(() => setLoading(false));
  }, []);

  const cats = [
    { label: 'Images',      bytes: info?.images || 0,    icon: Image,    color: 'rgba(160,160,200,0.6)' },
    { label: 'Videos',      bytes: info?.videos || 0,    icon: Film,     color: 'rgba(200,160,160,0.6)' },
    { label: 'Voice Notes', bytes: info?.audio || 0,     icon: Mic,      color: 'rgba(160,200,180,0.6)' },
    { label: 'Documents',   bytes: info?.documents || 0, icon: FileText, color: 'rgba(200,180,140,0.6)' },
  ];

  const total = info?.totalBytes || 0;
  const pct   = Math.min((total / LIMIT) * 100, 100);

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
            <h1 className="text-lg font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>Storage</h1>
          </div>

          <div className="px-5 pt-4 pb-24 space-y-4">
            {/* Total */}
            <div className="rounded-xl p-5" style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}>
              <p className="text-xs font-medium uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>Total Used</p>
              {loading ? (
                <div className="h-10 w-32 skeleton rounded-lg" />
              ) : (
                <>
                  <p className="text-3xl font-bold tracking-tight gradient-text mb-3">{fmt(total)}</p>
                  <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1, ease: [0.23, 1, 0.32, 1] }}
                      className="h-full rounded-full"
                      style={{ background: 'linear-gradient(90deg, var(--silver-dim), var(--silver-bright))' }}
                    />
                  </div>
                  <p className="text-xs mt-2" style={{ color: 'var(--text-disabled)' }}>
                    {fmt(total)} of {fmt(LIMIT)} used
                  </p>
                </>
              )}
            </div>

            {/* Breakdown */}
            <div className="space-y-2.5">
              {cats.map((cat, i) => (
                <motion.div
                  key={cat.label}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x:   0  }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-center gap-4 px-4 py-3.5 rounded-xl"
                  style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'var(--glass-heavy)', border: '1px solid var(--border)' }}
                  >
                    <cat.icon size={18} style={{ color: 'var(--silver)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{cat.label}</p>
                      <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{fmt(cat.bytes)}</p>
                    </div>
                    <div className="h-1 w-full rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: total > 0 ? `${(cat.bytes / total) * 100}%` : '0%' }}
                        transition={{ duration: 0.8, delay: i * 0.1 }}
                        className="h-full rounded-full"
                        style={{ background: cat.color }}
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <p className="text-xs text-center" style={{ color: 'var(--text-disabled)' }}>
              Media is encrypted and only accessible by you and your partner.
            </p>
          </div>
        </div>
        <Toast />
      </IonContent>
    </IonPage>
  );
}
