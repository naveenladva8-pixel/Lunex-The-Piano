import { Request, Response, NextFunction } from 'express';
import { messageService } from '../services/message.service';
import { sendSuccess } from '../utils/response';

export class MessageController {
  async getMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const { cursor, limit } = req.query;
      const result = await messageService.getMessages(
        req.user!.pairId!,
        req.user!.userId,
        cursor as string | undefined,
        limit ? Number(limit) : 50
      );
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async editMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const { content } = req.body;
      const result = await messageService.editMessage(
        req.params.messageId,
        req.user!.userId,
        content
      );
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async deleteMessage(req: Request, res: Response, next: NextFunction) {
    try {
      await messageService.deleteMessage(req.params.messageId, req.user!.userId);
      sendSuccess(res, null, 'Message deleted');
    } catch (err) {
      next(err);
    }
  }

  async pinMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await messageService.pinMessage(
        req.params.messageId,
        req.user!.userId,
        req.user!.pairId!
      );
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async getPinnedMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await messageService.getPinnedMessages(
        req.user!.pairId!,
        req.user!.userId
      );
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async markAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      await messageService.markAsRead(req.user!.pairId!, req.user!.userId);
      sendSuccess(res, null, 'Marked as read');
    } catch (err) {
      next(err);
    }
  }

  async reactToMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const { emoji } = req.body;
      const result = await messageService.reactToMessage(
        req.params.messageId,
        req.user!.userId,
        emoji
      );
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async searchMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const { q } = req.query;
      const result = await messageService.searchMessages(
        req.user!.pairId!,
        req.user!.userId,
        q as string
      );
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }
}

export const messageController = new MessageController();
