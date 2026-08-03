import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Heart, Mic } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import Avatar from '../../components/ui/Avatar';
import { Skeleton } from '../../components/ui/LoadingSkeleton';
import Toast from '../../components/ui/Toast';
import api from '../../services/api';

interface VoiceNote {
  id: string; url: string; durationMs: number;
  isFavorite: boolean; createdAt: string;
  uploadedBy: { displayName: string; avatarUrl?: string; };
}

function formatDur(ms: number) {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`;
}

const SPEEDS = [0.5, 1, 1.5, 2];

export default function VoiceNotesPage() {
  const [notes,    setNotes]    = useState<VoiceNote[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [playing,  setPlaying]  = useState<string | null>(null);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [speed,    setSpeed]    = useState(1);
  const audioRef  = useRef<HTMLAudioElement | null>(null);
  const timerRef  = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    api.get('/media?type=VOICE_NOTE').then(({ data }) => setNotes(data.data || [])).finally(() => setLoading(false));
    return () => { audioRef.current?.pause(); if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const play = (note: VoiceNote) => {
    if (playing === note.id) {
      audioRef.current?.pause();
      setPlaying(null);
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.src = ''; }
    const audio = new Audio(note.url);
    audio.playbackRate = speed;
    audioRef.current = audio;
    audio.play();
    setPlaying(note.id);
    setProgress((p) => ({ ...p, [note.id]: 0 }));
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      if (!audio.duration) return;
      setProgress((p) => ({ ...p, [note.id]: audio.currentTime / audio.duration }));
    }, 100);
    audio.onended = () => { setPlaying(null); setProgress((p) => ({ ...p, [note.id]: 0 })); if (timerRef.current) clearInterval(timerRef.current); };
  };

  const toggleFav = async (id: string) => {
    await api.patch(`/media/${id}/favorite`);
    setNotes((n) => n.map((x) => x.id === id ? { ...x, isFavorite: !x.isFavorite } : x));
  };

  return (
    <AppLayout title="Voice Notes" noPadding
      headerRight={
        <button
          onClick={() => setSpeed((s) => SPEEDS[(SPEEDS.indexOf(s) + 1) % SPEEDS.length])}
          className="px-3 h-8 rounded-lg text-sm font-semibold"
          style={{ background: 'var(--glass)', border: '1px solid var(--border)', color: 'var(--silver-mid)' }}
        >
          {speed}×
        </button>
      }
    >
      <div className="px-4 pb-32 pt-3">
        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
          </div>
        ) : notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Mic size={40} className="mb-4 opacity-20" style={{ color: 'var(--silver)' }} />
            <p className="font-medium" style={{ color: 'var(--text-muted)' }}>No voice notes yet</p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-disabled)' }}>Record voice notes in chat</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {notes.map((note, i) => {
              const prog    = progress[note.id] || 0;
              const isPlaying = playing === note.id;
              return (
                <motion.div
                  key={note.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="rounded-xl p-4"
                  style={{ background: 'var(--glass)', border: '1px solid var(--border)' }}
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={note.uploadedBy.avatarUrl} name={note.uploadedBy.displayName} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>
                        {note.uploadedBy.displayName} · {new Date(note.createdAt).toLocaleDateString()}
                      </p>
                      {/* Waveform bar */}
                      <div className="flex items-center gap-0.5 h-8 mb-2">
                        {Array.from({ length: 28 }).map((_, idx) => {
                          const filled = (idx / 28) <= prog;
                          const height = 20 + Math.sin(idx * 0.8) * 10 + Math.cos(idx * 0.4) * 6;
                          return (
                            <div
                              key={idx}
                              className="rounded-full flex-1 transition-colors"
                              style={{
                                height:     `${height}px`,
                                background: filled ? 'var(--silver-mid)' : 'rgba(255,255,255,0.12)',
                              }}
                            />
                          );
                        })}
                      </div>
                      <p className="text-xs font-mono" style={{ color: 'var(--text-disabled)' }}>
                        {formatDur(note.durationMs * prog)} / {formatDur(note.durationMs)}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 items-center">
                      <motion.button
                        whileTap={{ scale: 0.88 }}
                        onClick={() => play(note)}
                        className="w-11 h-11 rounded-full flex items-center justify-center"
                        style={{
                          background: isPlaying
                            ? 'linear-gradient(135deg, #D4D4D4, #888)'
                            : 'var(--glass-heavy)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        {isPlaying
                          ? <Pause size={18} style={{ color: '#0A0A0A' }} />
                          : <Play  size={18} style={{ color: 'var(--silver-mid)' }} fill="currentColor" />
                        }
                      </motion.button>
                      <motion.button whileTap={{ scale: 0.88 }} onClick={() => toggleFav(note.id)}>
                        <Heart size={16} className={note.isFavorite ? 'text-rose-400' : ''} style={{ color: note.isFavorite ? undefined : 'var(--text-disabled)' }} fill={note.isFavorite ? 'currentColor' : 'none'} />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
      <Toast />
    </AppLayout>
  );
}
