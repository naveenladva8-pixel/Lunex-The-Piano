import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Heart, Play } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import CircularGallery, { GalleryItem } from '../../components/ui/CircularGallery';
import { Skeleton } from '../../components/ui/LoadingSkeleton';
import { useAuthStore } from '../../store/auth.store';
import { usePairStore } from '../../store/pair.store';
import api from '../../services/api';
import Toast from '../../components/ui/Toast';

interface Media {
  id: string; url: string; thumbnailUrl?: string;
  type: 'IMAGE' | 'VIDEO'; isFavorite: boolean;
  createdAt: string; uploadedById: string;
}

function toGalleryItems(items: Media[]): GalleryItem[] {
  return items.map((m) => ({
    image: m.thumbnailUrl || m.url,
    text:  new Date(m.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  }));
}

export default function MemoriesPage() {
  const { user }  = useAuthStore();
  const { pair }  = usePairStore();
  const [media,    setMedia]    = useState<Media[]>([]);
  const [selected, setSelected] = useState<Media | null>(null);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/media').then(({ data }) => setMedia(data.data || [])).finally(() => setLoading(false));
  }, []);

  const toggleFav = async (id: string) => {
    await api.patch(`/media/${id}/favorite`);
    setMedia((m) => m.map((x) => x.id === id ? { ...x, isFavorite: !x.isFavorite } : x));
    if (selected?.id === id) setSelected((s) => s ? { ...s, isFavorite: !s.isFavorite } : s);
  };

  const mine    = media.filter((m) => m.uploadedById === user?.id);
  const theirs  = media.filter((m) => m.uploadedById !== user?.id);
  const partner = pair ? (pair.requesterId === user?.id ? pair.owner : pair.requester) : null;

  if (loading) {
    return (
      <AppLayout title="Memories" noPadding>
        <div className="px-4 pt-4 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
        </div>
      </AppLayout>
    );
  }

  if (media.length === 0) {
    return (
      <AppLayout title="Memories" noPadding>
        <div className="flex flex-col items-center justify-center py-32 text-center px-8">
          <div className="text-6xl mb-4 opacity-25">📸</div>
          <p className="font-semibold text-lg" style={{ color: 'var(--text-muted)' }}>No memories yet</p>
          <p className="text-sm mt-2 leading-relaxed" style={{ color: 'var(--text-disabled)' }}>
            Share photos and videos in chat — they'll appear here as your shared memories.
          </p>
        </div>
        <Toast />
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Memories" noPadding>
      <div className="pb-32">
        {/* "From You" section */}
        {mine.length > 0 && (
          <section>
            <div className="px-5 pt-5 pb-3 flex items-center gap-2">
              <Heart size={14} style={{ color: 'var(--silver)' }} />
              <h2 className="text-sm font-semibold tracking-wide" style={{ color: 'var(--text-primary)' }}>
                From You
              </h2>
              <span className="text-xs ml-1" style={{ color: 'var(--text-disabled)' }}>{mine.length}</span>
            </div>
            <div style={{ height: 340 }}>
              <CircularGallery
                items={toGalleryItems(mine)}
                bend={3}
                textColor="rgba(255,255,255,0.55)"
                borderRadius={0.06}
                scrollSpeed={2}
              />
            </div>
            {/* Tap hint */}
            <p className="text-center text-[10px] mt-2 mb-1" style={{ color: 'var(--text-disabled)' }}>
              Drag to browse · tap a memory to view
            </p>
          </section>
        )}

        {/* Divider */}
        {mine.length > 0 && theirs.length > 0 && (
          <div className="mx-5 my-4" style={{ height: 1, background: 'var(--border)' }} />
        )}

        {/* "From Partner" section */}
        {theirs.length > 0 && (
          <section>
            <div className="px-5 pt-2 pb-3 flex items-center gap-2">
              <Heart size={14} style={{ color: 'var(--silver)' }} />
              <h2 className="text-sm font-semibold tracking-wide" style={{ color: 'var(--text-primary)' }}>
                From {partner?.displayName ?? 'Your Partner'}
              </h2>
              <span className="text-xs ml-1" style={{ color: 'var(--text-disabled)' }}>{theirs.length}</span>
            </div>
            <div style={{ height: 340 }}>
              <CircularGallery
                items={toGalleryItems(theirs)}
                bend={-3}
                textColor="rgba(255,255,255,0.55)"
                borderRadius={0.06}
                scrollSpeed={2}
              />
            </div>
            <p className="text-center text-[10px] mt-2" style={{ color: 'var(--text-disabled)' }}>
              Drag to browse · tap a memory to view
            </p>
          </section>
        )}

        {/* Flat click-to-open: map gallery index back to original media items for viewer */}
        <div className="sr-only" aria-hidden="true">
          {media.map((m) => (
            <button key={m.id} onClick={() => setSelected(m)}>{m.id}</button>
          ))}
        </div>
      </div>

      {/* Full-screen viewer */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] flex flex-col"
            style={{ background: 'rgba(0,0,0,0.96)' }}
          >
            <div className="flex items-center justify-between px-4 pt-[calc(env(safe-area-inset-top)+12px)] pb-4">
              <button onClick={() => setSelected(null)}>
                <X size={22} style={{ color: 'var(--text-secondary)' }} />
              </button>
              <div className="flex gap-4">
                <motion.button whileTap={{ scale: 0.88 }} onClick={() => toggleFav(selected.id)}>
                  <Heart size={22} className={selected.isFavorite ? 'text-rose-400 fill-current' : ''} style={{ color: selected.isFavorite ? undefined : 'var(--text-secondary)' }} />
                </motion.button>
                <a href={selected.url} download target="_blank" rel="noreferrer">
                  <Download size={22} style={{ color: 'var(--text-secondary)' }} />
                </a>
              </div>
            </div>

            <div className="flex-1 flex items-center justify-center px-4">
              {selected.type === 'VIDEO' ? (
                <video src={selected.url} controls className="w-full max-h-[70vh] rounded-xl" />
              ) : (
                <img src={selected.url} alt="" className="max-w-full max-h-[70vh] rounded-xl object-contain" />
              )}
            </div>

            <p className="text-center pb-10 text-xs" style={{ color: 'var(--text-disabled)' }}>
              {new Date(selected.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <Toast />
    </AppLayout>
  );
}
