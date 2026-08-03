import React, { useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { PianoKey } from './PianoKey';
import { PianoTheme } from '../../types';
import { pianoAudio } from '../../services/piano.audio';

interface PianoProps {
  onNotePlay?: (note: string) => void;
  highlightedNotes?: string[];
  theme?: PianoTheme;
  octaves?: number;
  startOctave?: number;
  disabled?: boolean;
}

const WHITE_NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BLACK_NOTES = ['C#', 'D#', null, 'F#', 'G#', 'A#', null];
const BLACK_POSITIONS = [0, 1, null, 3, 4, 5, null];

// Black key offset relative to white key (percentage)
const BLACK_KEY_OFFSETS: Record<string, number> = {
  'C#': 36,
  'D#': 88,
  'F#': 194,
  'G#': 246,
  'A#': 298,
};

export const Piano: React.FC<PianoProps> = ({
  onNotePlay,
  highlightedNotes = [],
  theme = 'GRAND',
  octaves = 2,
  startOctave = 3,
  disabled = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isPointerDownRef = useRef(false);
  const lastGlissandoNote = useRef<string | null>(null);

  const getNoteFromPoint = (x: number, y: number): string | null => {
    const els = document.elementsFromPoint(x, y);
    for (const el of els) {
      const note = el.getAttribute('data-note');
      if (note) return note;
    }
    return null;
  };

  const handleGlissandoDown = useCallback(() => {
    isPointerDownRef.current = true;
    lastGlissandoNote.current = null;
  }, []);

  const handleGlissandoUp = useCallback(() => {
    isPointerDownRef.current = false;
    lastGlissandoNote.current = null;
  }, []);

  const handleGlissandoMove = useCallback((e: React.PointerEvent) => {
    if (!isPointerDownRef.current || disabled) return;
    const note = getNoteFromPoint(e.clientX, e.clientY);
    if (note && note !== lastGlissandoNote.current) {
      lastGlissandoNote.current = note;
      pianoAudio.playNote(note);
      onNotePlay?.(note);
    }
  }, [disabled, onNotePlay]);

  const getNoteId = (noteName: string, octave: number) => `${noteName}${octave}`;

  const isHighlighted = (note: string) => highlightedNotes.includes(note);

  const whiteKeys: Array<{ note: string; id: string }> = [];
  const blackKeys: Array<{ note: string; id: string; offset: number }> = [];

  for (let oct = startOctave; oct < startOctave + octaves; oct++) {
    WHITE_NOTES.forEach((note) => {
      whiteKeys.push({ note, id: getNoteId(note, oct) });
    });

    let whiteIndex = 0;
    BLACK_NOTES.forEach((note, i) => {
      if (note !== null) {
        const baseOffset = whiteIndex * 52;
        const relativeOffset = BLACK_KEY_OFFSETS[note] ?? 0;
        const globalOffset = (oct - startOctave) * (7 * 52) + (i === 0 ? 36 : i === 1 ? 88 : i === 3 ? 194 : i === 4 ? 246 : 298);
        blackKeys.push({
          note,
          id: getNoteId(note, oct),
          offset: globalOffset,
        });
      }
      if (i !== 2 && i !== 6) whiteIndex++;
    });
  }

  const totalWidth = whiteKeys.length * 52;

  return (
    <div
      ref={containerRef}
      className="overflow-x-auto overflow-y-hidden"
      style={{
        WebkitOverflowScrolling: 'touch',
        scrollbarWidth: 'none',
      }}
      onPointerDown={handleGlissandoDown}
      onPointerUp={handleGlissandoUp}
      onPointerLeave={handleGlissandoUp}
      onPointerMove={handleGlissandoMove}
    >
      <div
        className="relative"
        style={{
          width: totalWidth,
          height: 170,
        }}
      >
        {/* White keys */}
        <div className="flex" style={{ height: 160 }}>
          {whiteKeys.map(({ note, id }) => (
            <PianoKey
              key={id}
              note={id}
              isBlack={false}
              isHighlighted={isHighlighted(id)}
              onNotePlay={onNotePlay}
              theme={theme}
              disabled={disabled}
            />
          ))}
        </div>

        {/* Black keys overlaid */}
        {blackKeys.map(({ note, id, offset }) => (
          <div
            key={id}
            className="absolute top-0"
            style={{ left: offset }}
          >
            <PianoKey
              note={id}
              isBlack
              isHighlighted={isHighlighted(id)}
              onNotePlay={onNotePlay}
              theme={theme}
              disabled={disabled}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
