import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { pianoAudio } from '../../services/piano.audio';
import clsx from 'clsx';
import { PianoTheme } from '../../types';

interface PianoKeyProps {
  note: string;
  isBlack?: boolean;
  isHighlighted?: boolean;
  onNotePlay?: (note: string) => void;
  theme?: PianoTheme;
  disabled?: boolean;
}

const themeWhiteKey = {
  GRAND: 'from-gray-100 to-white',
  CRYSTAL: 'from-cyan-50 to-white',
  METALLIC_PURPLE: 'from-purple-100 to-white',
  ROSE_GOLD: 'from-rose-100 to-white',
  EBONY: 'from-gray-200 to-gray-100',
  VINTAGE: 'from-amber-50 to-yellow-50',
  MOONLIGHT: 'from-blue-50 to-white',
  MINIMAL: 'from-gray-50 to-white',
  NEON_SYNTH: 'from-green-50 to-white',
};

const themeBlackKey = {
  GRAND: 'from-gray-900 to-black',
  CRYSTAL: 'from-cyan-900 to-cyan-950',
  METALLIC_PURPLE: 'from-purple-900 to-purple-950',
  ROSE_GOLD: 'from-rose-900 to-rose-950',
  EBONY: 'from-stone-800 to-stone-900',
  VINTAGE: 'from-amber-900 to-amber-950',
  MOONLIGHT: 'from-blue-900 to-blue-950',
  MINIMAL: 'from-zinc-800 to-zinc-900',
  NEON_SYNTH: 'from-green-900 to-black',
};

const themeGlow = {
  GRAND: 'rgba(155,89,182,0.6)',
  CRYSTAL: 'rgba(6,182,212,0.6)',
  METALLIC_PURPLE: 'rgba(139,92,246,0.6)',
  ROSE_GOLD: 'rgba(244,114,182,0.6)',
  EBONY: 'rgba(255,255,255,0.3)',
  VINTAGE: 'rgba(245,158,11,0.6)',
  MOONLIGHT: 'rgba(99,102,241,0.6)',
  MINIMAL: 'rgba(255,255,255,0.2)',
  NEON_SYNTH: 'rgba(16,185,129,0.6)',
};

// Extract letter name from note string like "C#4" → "C#", "D3" → "D"
const noteName = (note: string) => note.replace(/\d+$/, '');

export const PianoKey: React.FC<PianoKeyProps> = ({
  note,
  isBlack = false,
  isHighlighted = false,
  onNotePlay,
  theme = 'GRAND',
  disabled = false,
}) => {
  const [isPressed, setIsPressed] = useState(false);

  const handlePress = useCallback(() => {
    if (disabled) return;
    setIsPressed(true);
    pianoAudio.playNote(note);
    onNotePlay?.(note);
  }, [note, disabled, onNotePlay]);

  const handleRelease = useCallback(() => {
    setIsPressed(false);
  }, []);

  const glowColor = themeGlow[theme];

  if (isBlack) {
    return (
      <motion.div
        data-note={note}
        onPointerDown={handlePress}
        onPointerUp={handleRelease}
        onPointerLeave={handleRelease}
        className={clsx(
          'absolute z-10 cursor-pointer select-none touch-none flex flex-col items-center justify-end pb-1.5',
          'rounded-b-md',
          `bg-gradient-to-b ${themeBlackKey[theme]}`,
          isPressed && 'brightness-125',
          isHighlighted && 'ring-2 ring-purple-DEFAULT ring-opacity-80'
        )}
        style={{
          width: '40px',
          height: '100px',
          boxShadow: isPressed
            ? `inset 0 -1px 2px rgba(0,0,0,0.5), 0 2px 4px rgba(0,0,0,0.6)`
            : `inset 0 -2px 4px rgba(0,0,0,0.5), 0 4px 8px rgba(0,0,0,0.6), ${isHighlighted ? `0 0 12px ${glowColor}` : ''}`,
          transform: isPressed ? 'translateY(2px)' : 'translateY(0)',
          transition: 'transform 0.05s ease, box-shadow 0.05s ease',
        }}
        whileTap={{ scale: 0.98 }}
      >
        <span style={{ fontSize: 8, color: 'rgba(255,255,255,0.45)', fontWeight: 600, letterSpacing: 0 }}>
          {noteName(note)}
        </span>
      </motion.div>
    );
  }

  return (
    <motion.div
      data-note={note}
      onPointerDown={handlePress}
      onPointerUp={handleRelease}
      onPointerLeave={handleRelease}
      className={clsx(
        'relative border border-black/20 cursor-pointer select-none touch-none flex flex-col items-center justify-end pb-2',
        'rounded-b-md',
        `bg-gradient-to-b ${themeWhiteKey[theme]}`,
        isHighlighted && 'ring-2 ring-inset ring-purple-DEFAULT ring-opacity-60'
      )}
      style={{
        width: '52px',
        height: '160px',
        boxShadow: isPressed
          ? `inset 0 -1px 4px rgba(0,0,0,0.15), 0 2px 4px rgba(0,0,0,0.2)`
          : `inset 0 -3px 6px rgba(0,0,0,0.1), 0 4px 8px rgba(0,0,0,0.15), ${isHighlighted ? `0 0 16px ${glowColor}` : ''}`,
        transform: isPressed ? 'translateY(2px)' : 'translateY(0)',
        transition: 'transform 0.05s ease, box-shadow 0.05s ease',
        background: isHighlighted
          ? `linear-gradient(180deg, rgba(155,89,182,0.15) 0%, rgba(232,160,191,0.08) 100%)`
          : undefined,
      }}
      whileTap={{ scale: 0.99 }}
    >
      <span style={{ fontSize: 10, color: 'rgba(0,0,0,0.28)', fontWeight: 600 }}>
        {noteName(note)}
      </span>
    </motion.div>
  );
};
