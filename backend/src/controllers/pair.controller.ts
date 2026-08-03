import { Request, Response, NextFunction } from 'express';
import { pairService } from '../services/pair.service';
import { sendSuccess, sendError } from '../utils/response';

export class PairController {
  async getMyPairCode(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await pairService.getMyPairCode(req.user!.userId);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async regeneratePairCode(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await pairService.regeneratePairCode(req.user!.userId);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async sendPairRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const { pairCode } = req.body;
      if (!pairCode) {
        sendError(res, 'Pair code is required', 400);
        return;
      }
      const result = await pairService.sendPairRequest(req.user!.userId, pairCode);
      sendSuccess(res, result, 'Pair request sent');
    } catch (err) {
      next(err);
    }
  }

  async respondToPairRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const { pairId } = req.params;
      const { accept } = req.body;
      const result = await pairService.respondToPairRequest(req.user!.userId, pairId, accept);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async getActivePair(req: Request, res: Response, next: NextFunction) {
    try {
      const pair = await pairService.getActivePair(req.user!.userId);
      sendSuccess(res, pair);
    } catch (err) {
      next(err);
    }
  }

  async getPendingRequests(req: Request, res: Response, next: NextFunction) {
    try {
      const requests = await pairService.getPendingRequests(req.user!.userId);
      sendSuccess(res, requests);
    } catch (err) {
      next(err);
    }
  }

  async updateRelationshipName(req: Request, res: Response, next: NextFunction) {
    try {
      const { name } = req.body;
      const result = await pairService.updateRelationshipName(req.user!.pairId!, name);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async endRelationship(req: Request, res: Response, next: NextFunction) {
    try {
      const { confirmation } = req.body;
      const result = await pairService.endRelationship(req.user!.userId, confirmation);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }
}

export const pairController = new PairController();
