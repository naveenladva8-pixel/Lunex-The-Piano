import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../config/database';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { hashMelody, compareMelody, validateMelody, NoteSequence } from '../utils/melody';
import { sendEmail, emailVerificationTemplate, passwordResetTemplate } from '../utils/email';
import { generatePairCode } from '../utils/pairCode';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

interface RegisterDTO {
  email: string;
  username: string;
  displayName: string;
  password: string;
}

interface LoginDTO {
  email: string;
  melodyNotes: NoteSequence;
  deviceName?: string;
  deviceType?: string;
  ipAddress?: string;
  userAgent?: string;
}

export class AuthService {
  async register(dto: RegisterDTO) {
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: dto.email }, { username: dto.username }] },
    });

    if (existing) {
      throw new AppError(
        existing.email === dto.email ? 'Email already in use' : 'Username already taken',
        409
      );
    }

    const emailVerifyToken = crypto.randomBytes(32).toString('hex');
    const emailVerifyExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        username: dto.username.toLowerCase(),
        displayName: dto.displayName,
        passwordHash,
        emailVerifyToken,
        emailVerifyExpiry,
        isEmailVerified: true, // auto-verify in development
        settings: { create: {} },
      },
    });

    await prisma.pairCode.create({
      data: {
        userId: user.id,
        code: generatePairCode(),
      },
    });

    await sendEmail({
      to: user.email,
      subject: 'Verify your Lunex account',
      html: emailVerificationTemplate(emailVerifyToken, user.displayName),
    });

    // Issue tokens immediately so user can set up melody without a separate login
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        refreshToken: crypto.randomBytes(40).toString('hex'),
        expiresAt,
      },
    });
    const payload = { userId: user.id, email: user.email, sessionId: session.id };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);
    await prisma.session.update({ where: { id: session.id }, data: { refreshToken } });

    logger.info(`User registered: ${user.email}`);
    return {
      user: { id: user.id, email: user.email, displayName: user.displayName },
      accessToken,
      refreshToken,
    };
  }

  async verifyEmail(token: string) {
    const user = await prisma.user.findFirst({
      where: {
        emailVerifyToken: token,
        emailVerifyExpiry: { gt: new Date() },
      },
    });

    if (!user) throw new AppError('Invalid or expired verification token', 400);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        emailVerifyToken: null,
        emailVerifyExpiry: null,
      },
    });

    return { message: 'Email verified successfully' };
  }

  async setupMelodyInitial(email: string, password: string, notes: NoteSequence) {
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() }, include: { melodyPassword: true } });
    if (!user || !user.passwordHash) throw new AppError('Invalid credentials', 401);

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new AppError('Invalid credentials', 401);

    if (user.melodyPassword) throw new AppError('Melody already set. Log in using your melody.', 409);

    const validation = validateMelody(notes);
    if (!validation.valid) throw new AppError(validation.error!, 400);

    const noteHash = hashMelody(notes);
    await prisma.melodyPassword.create({ data: { userId: user.id, noteHash, noteCount: notes.length } });

    // Issue session so user is logged in after setup
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const session = await prisma.session.create({
      data: { userId: user.id, refreshToken: crypto.randomBytes(40).toString('hex'), expiresAt },
    });
    const payload = { userId: user.id, email: user.email, sessionId: session.id };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);
    await prisma.session.update({ where: { id: session.id }, data: { refreshToken } });
    await prisma.user.update({ where: { id: user.id }, data: { isOnline: true, lastSeen: new Date() } });

    return { message: 'Melody set successfully', accessToken, refreshToken, user: this.sanitizeUser(user) };
  }

  async setupMelody(userId: string, notes: NoteSequence) {
    const validation = validateMelody(notes);
    if (!validation.valid) throw new AppError(validation.error!, 400);

    const existing = await prisma.melodyPassword.findUnique({ where: { userId } });
    if (existing) throw new AppError('Melody already set. Use change melody to update.', 409);

    const noteHash = hashMelody(notes);

    await prisma.melodyPassword.create({
      data: { userId, noteHash, noteCount: notes.length },
    });

    return { message: 'Melody password set successfully' };
  }

  async changeMelody(userId: string, currentNotes: NoteSequence, newNotes: NoteSequence) {
    const melody = await prisma.melodyPassword.findUnique({ where: { userId } });
    if (!melody) throw new AppError('No melody password set', 404);

    if (!compareMelody(currentNotes, melody.noteHash)) {
      throw new AppError('Current melody is incorrect', 401);
    }

    const validation = validateMelody(newNotes);
    if (!validation.valid) throw new AppError(validation.error!, 400);

    const noteHash = hashMelody(newNotes);

    await prisma.melodyPassword.update({
      where: { userId },
      data: { noteHash, noteCount: newNotes.length },
    });

    return { message: 'Melody updated successfully' };
  }

  async login(dto: LoginDTO) {
    const user = await prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      include: { melodyPassword: true },
    });

    if (!user) throw new AppError('Invalid credentials', 401);
    if (!user.isEmailVerified) throw new AppError('Please verify your email first', 403);
    if (!user.melodyPassword) throw new AppError('Melody password not set up', 403);

    const valid = compareMelody(dto.melodyNotes, user.melodyPassword.noteHash);
    if (!valid) throw new AppError('Invalid melody', 401);

    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        refreshToken: crypto.randomBytes(40).toString('hex'),
        deviceName: dto.deviceName,
        deviceType: dto.deviceType,
        ipAddress: dto.ipAddress,
        userAgent: dto.userAgent,
        expiresAt,
      },
    });

    const payload = { userId: user.id, email: user.email, sessionId: session.id };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken({ ...payload, sessionId: session.id });

    await prisma.session.update({
      where: { id: session.id },
      data: { refreshToken },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { isOnline: true, lastSeen: new Date() },
    });

    return { accessToken, refreshToken, user: this.sanitizeUser(user) };
  }

  async loginWithPassword(identifier: string, password: string) {
    // Accept either email or username
    const isEmail = identifier.includes('@');
    const user = await prisma.user.findFirst({
      where: isEmail
        ? { email: identifier.toLowerCase() }
        : { username: identifier.toLowerCase() },
      include: { melodyPassword: true },
    });

    if (!user || !user.passwordHash) throw new AppError('Invalid credentials', 401);
    if (!user.isEmailVerified) throw new AppError('Please verify your email first', 403);

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new AppError('Invalid credentials', 401);

    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const session = await prisma.session.create({
      data: { userId: user.id, refreshToken: crypto.randomBytes(40).toString('hex'), expiresAt },
    });

    const payload = { userId: user.id, email: user.email, sessionId: session.id };
    const accessToken  = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    await prisma.session.update({ where: { id: session.id }, data: { refreshToken } });
    await prisma.user.update({ where: { id: user.id }, data: { isOnline: true, lastSeen: new Date() } });

    return { accessToken, refreshToken, user: this.sanitizeUser(user) };
  }

  async refreshToken(token: string) {
    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch {
      throw new AppError('Invalid refresh token', 401);
    }

    const session = await prisma.session.findFirst({
      where: { refreshToken: token, isRevoked: false, expiresAt: { gt: new Date() } },
      include: { user: true },
    });

    if (!session) throw new AppError('Session not found or expired', 401);

    const newRefreshToken = crypto.randomBytes(40).toString('hex');
    const newSession = await prisma.session.update({
      where: { id: session.id },
      data: { refreshToken: newRefreshToken, lastUsedAt: new Date() },
    });

    const accessToken = signAccessToken({
      userId: session.user.id,
      email: session.user.email,
      sessionId: newSession.id,
    });
    const refreshToken = signRefreshToken({
      userId: session.user.id,
      email: session.user.email,
      sessionId: newSession.id,
    });

    await prisma.session.update({
      where: { id: newSession.id },
      data: { refreshToken },
    });

    return { accessToken, refreshToken };
  }

  async logout(sessionId: string) {
    await prisma.session.update({
      where: { id: sessionId },
      data: { isRevoked: true },
    });
  }

  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) return { message: 'If that email exists, a reset link has been sent.' };

    const token = crypto.randomBytes(32).toString('hex');
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: token,
        passwordResetExpiry: new Date(Date.now() + 60 * 60 * 1000),
      },
    });

    await sendEmail({
      to: user.email,
      subject: 'Reset your Lunex melody password',
      html: passwordResetTemplate(token, user.displayName),
    });

    return { message: 'If that email exists, a reset link has been sent.' };
  }

  async resetMelody(token: string, newNotes: NoteSequence) {
    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: token,
        passwordResetExpiry: { gt: new Date() },
      },
    });

    if (!user) throw new AppError('Invalid or expired reset token', 400);

    const validation = validateMelody(newNotes);
    if (!validation.valid) throw new AppError(validation.error!, 400);

    const noteHash = hashMelody(newNotes);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordResetToken: null, passwordResetExpiry: null },
      }),
      prisma.melodyPassword.upsert({
        where: { userId: user.id },
        update: { noteHash, noteCount: newNotes.length },
        create: { userId: user.id, noteHash, noteCount: newNotes.length },
      }),
      prisma.session.updateMany({
        where: { userId: user.id },
        data: { isRevoked: true },
      }),
    ]);

    return { message: 'Melody password reset successfully. Please log in again.' };
  }

  async getSessions(userId: string) {
    return prisma.session.findMany({
      where: { userId, isRevoked: false, expiresAt: { gt: new Date() } },
      select: {
        id: true,
        deviceName: true,
        deviceType: true,
        ipAddress: true,
        lastUsedAt: true,
        createdAt: true,
      },
      orderBy: { lastUsedAt: 'desc' },
    });
  }

  async revokeSession(userId: string, sessionId: string) {
    const session = await prisma.session.findFirst({ where: { id: sessionId, userId } });
    if (!session) throw new AppError('Session not found', 404);

    await prisma.session.update({ where: { id: sessionId }, data: { isRevoked: true } });
    return { message: 'Session revoked' };
  }

  private sanitizeUser(user: any) {
    const { emailVerifyToken, passwordResetToken, melodyPassword, ...safe } = user;
    if (melodyPassword) {
      safe.melodyPassword = { noteCount: melodyPassword.noteCount, createdAt: melodyPassword.createdAt };
    }
    return safe;
  }
}

export const authService = new AuthService();
