import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, Trash2 } from 'lucide-react';
import { useVoiceRecorder } from '../../hooks/useVoiceRecorder';

interface Props {
  onSend: (blob: Blob, durationMs: number) => void;
}

function formatDuration(secs: number) {
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function VoiceRecorderBar({ onSend }: Props) {
  const { isRecording, duration, start, stop, cancel } = useVoiceRecorder();

  const handleMicPress = async () => {
    if (isRecording) {
      const result = await stop();
      if (result.durationMs > 500) {
        onSend(result.blob, result.durationMs);
      }
    } else {
      await start();
    }
  };

  return (
    <div className="flex items-center gap-3">
      <AnimatePresence>
        {isRecording && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex items-center gap-2 flex-1"
          >
            {/* Trash / cancel */}
            <button
              onClick={cancel}
              className="w-9 h-9 rounded-full bg-red-500/20 flex items-center justify-center"
            >
              <Trash2 size={16} className="text-red-400" />
            </button>

            {/* Waveform + timer */}
            <div className="flex-1 glass rounded-full px-4 py-2 flex items-center gap-2">
              {/* Fake waveform bars */}
              <div className="flex items-center gap-0.5 h-5">
                {Array.from({ length: 16 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="w-0.5 bg-rose-400 rounded-full"
                    animate={{
                      height: [`${Math.random() * 14 + 4}px`, `${Math.random() * 14 + 4}px`],
                    }}
                    transition={{
                      duration: 0.4,
                      repeat: Infinity,
                      repeatType: 'reverse',
                      delay: i * 0.05,
                    }}
                  />
                ))}
              </div>
              <span className="text-xs font-mono text-white/60 ml-auto">{formatDuration(duration)}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mic / Stop button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={handleMicPress}
        className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
          isRecording
            ? 'bg-red-500 shadow-lg shadow-red-500/30'
            : 'bg-white/10 hover:bg-white/15'
        }`}
      >
        <AnimatePresence mode="wait">
          {isRecording ? (
            <motion.div
              key="stop"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
            >
              <Square size={18} className="text-white fill-white" />
            </motion.div>
          ) : (
            <motion.div
              key="mic"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
            >
              <Mic size={18} className="text-white/70" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
