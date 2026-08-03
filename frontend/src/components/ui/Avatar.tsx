import React, { useState } from 'react';
import clsx from 'clsx';

type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface AvatarProps {
  src?:     string | null;
  name?:    string | null;
  size?:    Size;
  online?:  boolean;
  className?: string;
  onClick?: () => void;
}

const sizeMap: Record<Size, { wrap: string; text: string; dot: string }> = {
  xs:   { wrap: 'w-6 h-6',   text: 'text-[10px] font-bold', dot: 'w-1.5 h-1.5 border' },
  sm:   { wrap: 'w-8 h-8',   text: 'text-xs font-semibold', dot: 'w-2 h-2 border' },
  md:   { wrap: 'w-10 h-10', text: 'text-sm font-semibold',  dot: 'w-2.5 h-2.5 border' },
  lg:   { wrap: 'w-12 h-12', text: 'text-base font-semibold',dot: 'w-3 h-3 border' },
  xl:   { wrap: 'w-16 h-16', text: 'text-lg font-bold',      dot: 'w-3.5 h-3.5 border-2' },
  '2xl':{ wrap: 'w-20 h-20', text: 'text-2xl font-bold',     dot: 'w-4 h-4 border-2' },
};

const GRADIENTS = [
  'from-[#2C2C38] to-[#484854]',
  'from-[#2A323E] to-[#404C5A]',
  'from-[#32282C] to-[#504048]',
  'from-[#283228] to-[#404840]',
  'from-[#2E2A3A] to-[#4A465A]',
  'from-[#382C28] to-[#564844]',
];

function getGradient(name?: string | null) {
  if (!name) return GRADIENTS[0];
  return GRADIENTS[name.charCodeAt(0) % GRADIENTS.length];
}

function initials(name?: string | null) {
  if (!name) return '?';
  const p = name.trim().split(/\s+/);
  return p.length === 1
    ? p[0][0].toUpperCase()
    : (p[0][0] + p[p.length - 1][0]).toUpperCase();
}

export default function Avatar({ src, name, size = 'md', online, className, onClick }: AvatarProps) {
  const [err, setErr] = useState(false);
  const s = sizeMap[size];

  return (
    <div className={clsx('relative flex-shrink-0', className)}>
      <div
        onClick={onClick}
        className={clsx(
          s.wrap, 'rounded-full overflow-hidden flex items-center justify-center',
          `bg-gradient-to-br ${getGradient(name)}`,
          onClick && 'cursor-pointer hover:opacity-85 transition-opacity',
        )}
      >
        {src && !err ? (
          <img src={src} alt={name || ''} className="w-full h-full object-cover" onError={() => setErr(true)} />
        ) : (
          <span className={clsx(s.text, 'select-none tracking-tight')} style={{ color: 'var(--text-secondary)' }}>
            {initials(name)}
          </span>
        )}
      </div>

      {online !== undefined && (
        <span
          className={clsx(
            s.dot, 'absolute bottom-0 right-0 rounded-full',
            'border-[var(--bg-0)]',
            online ? 'bg-emerald-400' : 'bg-[var(--text-disabled)]',
          )}
        />
      )}
    </div>
  );
}
