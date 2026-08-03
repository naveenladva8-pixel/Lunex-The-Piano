import { letterService } from '../services/letter.service';
import { logger } from '../utils/logger';

let interval: NodeJS.Timeout | null = null;

export function startLetterDeliveryJob(intervalMs = 60_000) {
  if (interval) return;

  const run = async () => {
    try {
      const count = await letterService.deliverScheduledLetters();
      if (count > 0) {
        logger.info(`[LetterJob] Delivered ${count} scheduled letter(s)`);
      }
    } catch (err) {
      logger.error('[LetterJob] Error delivering letters:', err);
    }
  };

  run();
  interval = setInterval(run, intervalMs);
  logger.info('[LetterJob] Letter delivery job started');
}

export function stopLetterDeliveryJob() {
  if (interval) {
    clearInterval(interval);
    interval = null;
    logger.info('[LetterJob] Letter delivery job stopped');
  }
}
