import { Children, cloneElement, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import './Dock.css';

export interface DockItemData {
  icon:      React.ReactNode;
  label:     string;
  onClick:   () => void;
  className?: string;
  active?:   boolean;
}

interface SpringOptions { mass?: number; stiffness?: number; damping?: number; }

interface DockItemProps {
  children:      React.ReactNode;
  className?:    string;
  onClick?:      () => void;
  mouseX:        ReturnType<typeof useMotionValue<number>>;
  spring:        SpringOptions;
  distance:      number;
  magnification: number;
  baseItemSize:  number;
  label:         string;
  active?:       boolean;
}

function DockItem({ children, className = '', onClick, mouseX, spring, distance, magnification, baseItemSize, label, active }: DockItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isHovered = useMotionValue(0);

  const mouseDistance = useTransform(mouseX, (val: number) => {
    const rect = ref.current?.getBoundingClientRect() ?? { x: 0, width: baseItemSize };
    return val - rect.x - baseItemSize / 2;
  });

  const targetSize = useTransform(mouseDistance, [-distance, 0, distance], [baseItemSize, magnification, baseItemSize]);
  const size = useSpring(targetSize, spring);

  return (
    <motion.div
      ref={ref}
      style={{ width: size, height: size }}
      onHoverStart={() => isHovered.set(1)}
      onHoverEnd={() => isHovered.set(0)}
      onFocus={() => isHovered.set(1)}
      onBlur={() => isHovered.set(0)}
      onClick={onClick}
      className={`dock-item ${active ? 'active' : ''} ${className}`}
      tabIndex={0}
      role="button"
      aria-label={label}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(); } }}
    >
      {Children.map(children, (child) =>
        cloneElement(child as React.ReactElement<any>, { isHovered })
      )}
    </motion.div>
  );
}

function DockLabel({ children, className = '', isHovered }: { children?: React.ReactNode; className?: string; isHovered?: ReturnType<typeof useMotionValue<number>> }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isHovered) return;
    const unsub = isHovered.on('change', (v) => setVisible(v === 1));
    return unsub;
  }, [isHovered]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: 1, y: -10 }}
          exit={{ opacity: 0, y: 0 }}
          transition={{ duration: 0.18 }}
          className={`dock-label ${className}`}
          role="tooltip"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DockIcon({ children, className = '' }: { children?: React.ReactNode; className?: string; isHovered?: any }) {
  return <div className={`dock-icon ${className}`}>{children}</div>;
}

interface DockProps {
  items:         DockItemData[];
  className?:    string;
  distance?:     number;
  panelHeight?:  number;
  baseItemSize?: number;
  dockHeight?:   number;
  magnification?: number;
  spring?:       SpringOptions;
}

export default function Dock({
  items,
  className    = '',
  spring       = { mass: 0.1, stiffness: 150, damping: 12 },
  magnification = 70,
  distance     = 200,
  panelHeight  = 68,
  dockHeight   = 256,
  baseItemSize = 50,
}: DockProps) {
  const mouseX   = useMotionValue(Infinity);
  const isHovered = useMotionValue(0);

  const maxHeight = useMemo(
    () => Math.max(dockHeight, magnification + magnification / 2 + 4),
    [magnification, dockHeight],
  );
  const heightRow = useTransform(isHovered, [0, 1], [panelHeight, maxHeight]);
  const height    = useSpring(heightRow, spring);

  return (
    <motion.div style={{ height, scrollbarWidth: 'none' } as any} className="dock-outer">
      <motion.div
        onMouseMove={({ pageX }) => { isHovered.set(1); mouseX.set(pageX); }}
        onMouseLeave={() => { isHovered.set(0); mouseX.set(Infinity); }}
        className={`dock-panel ${className}`}
        style={{ height: panelHeight }}
        role="toolbar"
        aria-label="Application dock"
      >
        {items.map((item, i) => (
          <DockItem
            key={i}
            onClick={item.onClick}
            className={item.className}
            mouseX={mouseX}
            spring={spring}
            distance={distance}
            magnification={magnification}
            baseItemSize={baseItemSize}
            label={item.label}
            active={item.active}
          >
            <DockIcon>{item.icon}</DockIcon>
            <DockLabel>{item.label}</DockLabel>
          </DockItem>
        ))}
      </motion.div>
    </motion.div>
  );
}
