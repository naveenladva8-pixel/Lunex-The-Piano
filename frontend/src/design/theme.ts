// ─── Lunex Design System ───────────────────────────────────────────────────
// Single source of truth for all design tokens.

export const colors = {
  // Layered dark backgrounds
  bg: {
    0: '#090909',
    1: '#101114',
    2: '#121418',
    3: '#17191D',
    4: '#1C1E24',
    5: '#202328',
  },

  // Glass card surfaces
  glass: {
    DEFAULT: 'rgba(255,255,255,0.06)',
    hover:   'rgba(255,255,255,0.085)',
    active:  'rgba(255,255,255,0.11)',
    heavy:   'rgba(255,255,255,0.10)',
    overlay: 'rgba(9,9,9,0.65)',
  },

  // Borders
  border: {
    DEFAULT: 'rgba(255,255,255,0.08)',
    hover:   'rgba(255,255,255,0.14)',
    focus:   'rgba(255,255,255,0.28)',
    subtle:  'rgba(255,255,255,0.04)',
  },

  // Metallic silver accent
  silver: {
    dim:     '#7A7A7A',
    DEFAULT: '#A8A8A8',
    mid:     '#C0C0C0',
    bright:  '#E2E2E2',
    pure:    '#F0F0F0',
  },

  // Gunmetal
  gunmetal: {
    deep:    '#1E2028',
    DEFAULT: '#2C2E36',
    mid:     '#3A3C46',
    light:   '#4A4C58',
  },

  // Text hierarchy
  text: {
    primary:   '#FFFFFF',
    secondary: '#D6D6D6',
    muted:     '#A4A4A4',
    disabled:  '#666666',
    inverse:   '#090909',
  },

  // Semantic
  success: 'rgba(52, 199, 89,  0.9)',
  error:   'rgba(255, 69,  58,  0.9)',
  warning: 'rgba(255, 159, 10,  0.9)',
  info:    'rgba(100, 210, 255, 0.9)',
} as const;

export const typography = {
  fontFamily: {
    sans:  "'Inter', 'SF Pro Display', 'Geist', 'Manrope', system-ui, sans-serif",
    mono:  "'SF Mono', 'Fira Code', 'Geist Mono', monospace",
  },
  fontSize: {
    '2xs': '11px',
    xs:    '13px',
    sm:    '14px',
    base:  '15px',
    md:    '16px',
    lg:    '17px',
    xl:    '19px',
    '2xl': '22px',
    '3xl': '26px',
    '4xl': '30px',
    '5xl': '36px',
  },
  fontWeight: {
    regular:    '400',
    medium:     '500',
    semibold:   '600',
    bold:       '700',
    extrabold:  '800',
  },
  lineHeight: {
    tight:   '1.2',
    snug:    '1.35',
    normal:  '1.5',
    relaxed: '1.65',
  },
  letterSpacing: {
    tight:  '-0.02em',
    normal: '-0.01em',
    wide:   '0.02em',
    wider:  '0.06em',
    widest: '0.12em',
  },
} as const;

export const spacing = {
  0:    '0px',
  0.5:  '2px',
  1:    '4px',
  1.5:  '6px',
  2:    '8px',
  2.5:  '10px',
  3:    '12px',
  4:    '16px',
  5:    '20px',
  6:    '24px',
  7:    '28px',
  8:    '32px',
  10:   '40px',
  12:   '48px',
  14:   '56px',
  16:   '64px',
  20:   '80px',
  24:   '96px',
} as const;

export const radius = {
  none:  '0px',
  xs:    '6px',
  sm:    '10px',
  md:    '14px',
  lg:    '18px',
  xl:    '22px',
  '2xl': '28px',
  '3xl': '36px',
  full:  '9999px',
} as const;

export const shadows = {
  none:   'none',
  xs:     '0 1px 4px rgba(0,0,0,0.3)',
  sm:     '0 2px 8px rgba(0,0,0,0.35)',
  md:     '0 4px 16px rgba(0,0,0,0.4)',
  lg:     '0 8px 28px rgba(0,0,0,0.45)',
  xl:     '0 16px 48px rgba(0,0,0,0.5)',
  glass:  '0 10px 40px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06)',
  glow:   '0 0 20px rgba(200,200,200,0.08)',
  glowMd: '0 0 40px rgba(200,200,200,0.12)',
  inner:  'inset 0 1px 0 rgba(255,255,255,0.06)',
} as const;

export const animations = {
  duration: {
    instant:  '80ms',
    fast:     '150ms',
    base:     '220ms',
    slow:     '320ms',
    slower:   '480ms',
  },
  easing: {
    linear:   'linear',
    in:       'cubic-bezier(0.4, 0, 1, 1)',
    out:      'cubic-bezier(0, 0, 0.2, 1)',
    inOut:    'cubic-bezier(0.4, 0, 0.2, 1)',
    spring:   'cubic-bezier(0.34, 1.56, 0.64, 1)',
    snappy:   'cubic-bezier(0.23, 1, 0.32, 1)',
  },
} as const;

// Framer Motion variants — importable across the app
export const motionVariants = {
  fadeIn: {
    hidden:  { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.22 } },
  },
  slideUp: {
    hidden:  { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.23, 1, 0.32, 1] } },
  },
  slideDown: {
    hidden:  { opacity: 0, y: -12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.24, ease: [0.23, 1, 0.32, 1] } },
  },
  scaleIn: {
    hidden:  { opacity: 0, scale: 0.94 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.22, ease: [0.34, 1.56, 0.64, 1] } },
  },
  stagger: (staggerChildren = 0.06) => ({
    hidden:  {},
    visible: { transition: { staggerChildren } },
  }),
} as const;

export default {
  colors,
  typography,
  spacing,
  radius,
  shadows,
  animations,
  motionVariants,
};
