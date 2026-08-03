import crypto from 'crypto';

const CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generatePairCode(): string {
  const segment = (len: number) =>
    Array.from(crypto.randomBytes(len))
      .map((b) => CHARSET[b % CHARSET.length])
      .join('');
  return `LNX${segment(1)}-${segment(4)}`;
}
