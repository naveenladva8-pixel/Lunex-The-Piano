import React, { useState, useRef } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHistory } from 'react-router-dom';
import { ChevronLeft, Check, ImagePlus, X } from 'lucide-react';
import { useAuthStore } from '../../store/auth.store';
import { useUIStore } from '../../store/ui.store';
import Button from '../../components/ui/Button';
import Toast from '../../components/ui/Toast';
import api from '../../services/api';

const WALLPAPERS = [
  { id: 'void',      name: 'Void',      bg: '#090909' },
  { id: 'deep',      name: 'Deep',      bg: 'linear-gradient(135deg,#0D0D14,#141420)' },
  { id: 'graphite',  name: 'Graphite',  bg: 'linear-gradient(135deg,#111114,#1A1A20)' },
  { id: 'slate',     name: 'Slate',     bg: 'linear-gradient(135deg,#0E1014,#16181E)' },
  { id: 'onyx',      name: 'Onyx',      bg: 'linear-gradient(135deg,#101010,#181818)' },
  { id: 'charcoal',  name: 'Charcoal',  bg: 'linear-gradient(135deg,#131316,#1C1C22)' },
  { id: 'midnight',  name: 'Midnight',  bg: 'linear-gradient(135deg,#0A0A12,#14141E)' },
  { id: 'steel',     name: 'Steel',     bg: 'linear-gradient(135deg,#0E1218,#181C24)' },
  { id: 'obsidian',  name: 'Obsidian',  bg: 'linear-gradient(135deg,#0C0C0C,#161618)' },
];

const GALLERY_KEY = 'lunex_gallery_wallpaper';

export default function WallpaperPage() {
  const history = useHistory();
  const { user, updateUser } = useAuthStore();
  const { showToast } = useUIStore() as any;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const savedId = user?.settings?.chatWallpaperId || 'void';
  const [selected, setSelected] = useState(savedId);
  const [galleryPreview, setGalleryPreview] = useState<string | null>(
    savedId === 'local_gallery' ? localStorage.getItem(GALLERY_KEY) : null
  );
  const [showPermission, setShowPermission] = useState(false);
  const [saving, setSaving] = useState(false);

  const requestGallery = () => setShowPermission(true);

  const openPicker = () => {
    setShowPermission(false);
    fileInputRef.current?.click();
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { showToast('Please select an image file', 'error'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setGalleryPreview(dataUrl);
      localStorage.setItem(GALLERY_KEY, dataUrl);
      setSelected('local_gallery');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const clearGallery = () => {
    setGalleryPreview(null);
    localStorage.removeItem(GALLERY_KEY);
    setSelected('void');
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.patch('/users/settings', { chatWallpaperId: selected });
      updateUser({ settings: { ...(user?.settings as any), chatWallpaperId: selected } });
      showToast('Wallpaper applied', 'success');
      history.goBack();
    } catch { showToast('Failed to save', 'error'); }
    finally { setSaving(false); }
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
              Chat Wallpaper
            </h1>
          </div>

          <div className="px-5 pt-4 pb-32">
            {/* Gallery section */}
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--text-disabled)' }}>
              From Gallery
            </p>

            <div className="flex gap-3 mb-6">
              {/* Pick from gallery button */}
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={requestGallery}
                className="relative aspect-[9/16] rounded-xl overflow-hidden flex flex-col items-center justify-center gap-2"
                style={{
                  width: 90,
                  background: 'var(--glass)',
                  border: `2px dashed ${selected === 'local_gallery' ? 'var(--silver-mid)' : 'var(--border)'}`,
                }}
              >
                <ImagePlus size={20} style={{ color: 'var(--text-muted)' }} />
                <span className="text-[9px] font-medium" style={{ color: 'var(--text-disabled)' }}>
                  {galleryPreview ? 'Change' : 'Choose'}
                </span>
              </motion.button>

              {/* Gallery preview */}
              {galleryPreview && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSelected('local_gallery')}
                  className="relative aspect-[9/16] rounded-xl overflow-hidden"
                  style={{
                    width: 90,
                    border: `2px solid ${selected === 'local_gallery' ? 'var(--silver-mid)' : 'var(--border)'}`,
                    boxShadow: selected === 'local_gallery' ? '0 0 16px rgba(192,192,192,0.15)' : undefined,
                  }}
                >
                  <img src={galleryPreview} alt="Gallery wallpaper" className="w-full h-full object-cover" />
                  {/* Fake chat bubbles */}
                  <div className="absolute inset-0 p-2 flex flex-col justify-end gap-1.5">
                    <div className="self-start bg-black/30 rounded-lg px-2 py-1 max-w-[70%]">
                      <div className="h-1 w-12 rounded bg-white/30" />
                    </div>
                    <div className="self-end bg-black/20 rounded-lg px-2 py-1 max-w-[70%]">
                      <div className="h-1 w-8 rounded bg-white/35" />
                    </div>
                  </div>
                  {selected === 'local_gallery' && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg,#D4D4D4,#888)' }}>
                      <Check size={11} style={{ color: '#0A0A0A' }} />
                    </div>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); clearGallery(); }}
                    className="absolute top-2 left-2 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(0,0,0,0.6)' }}
                  >
                    <X size={10} style={{ color: 'white' }} />
                  </button>
                </motion.button>
              )}
            </div>

            {/* Preset wallpapers */}
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--text-disabled)' }}>
              Presets
            </p>
            <div className="grid grid-cols-3 gap-3">
              {WALLPAPERS.map((wp) => (
                <motion.button
                  key={wp.id}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSelected(wp.id)}
                  className="relative aspect-[9/16] rounded-xl overflow-hidden"
                  style={{
                    background: wp.bg,
                    border: `2px solid ${selected === wp.id ? 'var(--silver-mid)' : 'var(--border)'}`,
                    boxShadow: selected === wp.id ? '0 0 16px rgba(192,192,192,0.15)' : undefined,
                  }}
                >
                  <div className="absolute inset-0 p-2 flex flex-col justify-end gap-1.5">
                    <div className="self-start bg-white/08 rounded-lg px-2 py-1 max-w-[70%]">
                      <div className="h-1 w-12 rounded bg-white/20" />
                    </div>
                    <div className="self-end bg-white/12 rounded-lg px-2 py-1 max-w-[70%]">
                      <div className="h-1 w-8 rounded bg-white/25" />
                    </div>
                  </div>
                  {selected === wp.id && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg,#D4D4D4,#888)' }}>
                      <Check size={11} style={{ color: '#0A0A0A' }} />
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 py-1 text-center">
                    <span className="text-[9px] font-medium" style={{ color: 'rgba(255,255,255,0.4)' }}>{wp.name}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Save bar */}
          <div
            className="fixed bottom-0 left-0 right-0 px-5 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-4"
            style={{ background: 'linear-gradient(to top, var(--bg-0) 60%, transparent)' }}
          >
            <Button fullWidth size="lg" loading={saving} onClick={save}>
              Apply Wallpaper
            </Button>
          </div>
        </div>

        {/* Permission dialog */}
        <AnimatePresence>
          {showPermission && (
            <motion.div
              className="fixed inset-0 z-[300] flex items-end justify-center px-4 pb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
              onClick={() => setShowPermission(false)}
            >
              <motion.div
                initial={{ y: 60, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 40, opacity: 0 }}
                transition={{ type: 'spring', damping: 24, stiffness: 280 }}
                onClick={e => e.stopPropagation()}
                className="w-full max-w-sm rounded-3xl p-6 space-y-4"
                style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}
              >
                <div className="text-center">
                  <div className="text-4xl mb-3">🖼️</div>
                  <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                    Access Photos
                  </h3>
                  <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
                    Lunex would like to use a photo from your gallery as your chat wallpaper. Your photo stays on your device.
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button variant="ghost" fullWidth onClick={() => setShowPermission(false)}>
                    Don't Allow
                  </Button>
                  <Button fullWidth onClick={openPicker}>
                    Allow
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFile}
        />

        <Toast />
      </IonContent>
    </IonPage>
  );
}
