import { useRef, useState, useCallback } from 'react';

// Detect secret gesture sequence for melody setup mode
// Pattern: → → ← ← ←
const SETUP_SEQUENCE = ['right', 'right', 'left', 'left', 'left'];
const SWIPE_THRESHOLD = 80;
const MAX_VERTICAL_RATIO = 0.6;

export function usePianoGesture(onSetupGesture: () => void) {
  const touchStart = useRef({ x: 0, y: 0 });
  const buffer = useRef<string[]>([]);
  const [swipeCount, setSwipeCount] = useState(0);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, []);

  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;

    if (
      Math.abs(dx) < SWIPE_THRESHOLD ||
      Math.abs(dy) / Math.abs(dx) > MAX_VERTICAL_RATIO
    ) return;

    const direction = dx > 0 ? 'right' : 'left';
    const next = [...buffer.current, direction];

    if (next.length > SETUP_SEQUENCE.length) next.shift();
    buffer.current = next;

    setSwipeCount((c) => c + 1);

    if (JSON.stringify(next) === JSON.stringify(SETUP_SEQUENCE)) {
      buffer.current = [];
      onSetupGesture();
    }
  }, [onSetupGesture]);

  return { onTouchStart, onTouchEnd };
}
