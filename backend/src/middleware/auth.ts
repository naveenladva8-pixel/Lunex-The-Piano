import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, TokenPayload } from '../utils/jwt';
import { sendError } from '../utils/response';
import { prisma } from '../config/database';

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload & { pairId?: string | null };
    }
  }
}

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    sendError(res, 'Unauthorized', 401);
    return;
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        pairAsOwner: { select: { id: true, status: true } },
        sentPairRequests: { select: { id: true, status: true } },
      },
    });

    if (!user) {
      sendError(res, 'User not found', 401);
      return;
    }

    const activePair =
      user.pairAsOwner.find((p) => p.status === 'ACTIVE') ||
      user.sentPairRequests.find((p) => p.status === 'ACTIVE');

    req.user = {
      ...payload,
      pairId: activePair?.id ?? null,
    };

    next();
  } catch {
    sendError(res, 'Invalid or expired token', 401);
  }
}

export function requirePair(req: Request, res: Response, next: NextFunction): void {
  if (!req.user?.pairId) {
    sendError(res, 'You must be paired to access this resource', 403);
    return;
  }
  next();
}
