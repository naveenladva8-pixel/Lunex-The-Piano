import crypto from 'crypto';
import { env } from '../config/env';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const TAG_LENGTH = 16;
const KEY = Buffer.from(env.MELODY_ENCRYPTION_KEY, 'hex');

export type NoteSequence = string[];

export function hashMelody(notes: NoteSequence): string {
  const normalized = notes.join(',').toLowerCase();
  return crypto
    .createHmac('sha256', env.MELODY_ENCRYPTION_KEY)
    .update(normalized)
    .digest('hex');
}

export function encryptMelody(notes: NoteSequence): string {
  const text = notes.join(',').toLowerCase();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

export function decryptMelody(data: string): NoteSequence {
  const buf = Buffer.from(data, 'base64');
  const iv = buf.subarray(0, IV_LENGTH);
  const tag = buf.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
  const encrypted = buf.subarray(IV_LENGTH + TAG_LENGTH);
  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
  return decrypted.split(',');
}

export function validateMelody(notes: NoteSequence): { valid: boolean; error?: string } {
  if (!Array.isArray(notes) || notes.length < 5) {
    return { valid: false, error: 'Melody must contain at least 5 notes.' };
  }
  if (notes.length > 10) {
    return { valid: false, error: 'Melody cannot contain more than 10 notes.' };
  }
  const validNotes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const notePattern = /^[A-G]#?\d?$/;
  for (const note of notes) {
    const base = note.replace(/\d$/, '').toUpperCase();
    if (!validNotes.includes(base) && !notePattern.test(note)) {
      return { valid: false, error: `Invalid note: ${note}` };
    }
  }
  return { valid: true };
}

export function compareMelody(inputNotes: NoteSequence, storedHash: string): boolean {
  const inputHash = hashMelody(inputNotes);
  return crypto.timingSafeEqual(Buffer.from(inputHash), Buffer.from(storedHash));
}
