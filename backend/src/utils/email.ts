import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { logger } from './logger';

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

export async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<void> {
  try {
    await transporter.sendMail({
      from: env.EMAIL_FROM,
      ...options,
    });
    logger.info(`Email sent to ${options.to}: ${options.subject}`);
  } catch (err) {
    logger.error('Failed to send email', { error: err, to: options.to });
    throw err;
  }
}

export function emailVerificationTemplate(token: string, displayName: string): string {
  const url = `${env.CLIENT_URL}/verify-email?token=${token}`;
  return `
  <!DOCTYPE html>
  <html>
  <head><meta charset="utf-8"><title>Verify Your Email — Lunex</title></head>
  <body style="margin:0;padding:0;background:#0a0a0f;font-family:'Helvetica Neue',sans-serif;">
    <div style="max-width:480px;margin:60px auto;padding:48px 40px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:24px;">
      <div style="text-align:center;margin-bottom:32px;">
        <div style="font-size:32px;font-weight:800;background:linear-gradient(135deg,#9B59B6,#E8A0BF);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Lunex</div>
        <div style="color:rgba(255,255,255,0.4);font-size:13px;margin-top:4px;letter-spacing:2px;">A PRIVATE WORLD FOR TWO</div>
      </div>
      <h2 style="color:#fff;font-size:22px;font-weight:600;margin:0 0 12px;">Hello, ${displayName}</h2>
      <p style="color:rgba(255,255,255,0.6);font-size:15px;line-height:1.6;margin:0 0 32px;">Please verify your email address to complete your Lunex account setup.</p>
      <a href="${url}" style="display:block;text-align:center;padding:16px 32px;background:linear-gradient(135deg,#9B59B6,#E8A0BF);color:#fff;text-decoration:none;border-radius:14px;font-weight:600;font-size:16px;">Verify Email Address</a>
      <p style="color:rgba(255,255,255,0.3);font-size:12px;text-align:center;margin-top:24px;">This link expires in 24 hours. If you did not create a Lunex account, ignore this email.</p>
    </div>
  </body>
  </html>
  `;
}

export function passwordResetTemplate(token: string, displayName: string): string {
  const url = `${env.CLIENT_URL}/reset-password?token=${token}`;
  return `
  <!DOCTYPE html>
  <html>
  <head><meta charset="utf-8"><title>Reset Password — Lunex</title></head>
  <body style="margin:0;padding:0;background:#0a0a0f;font-family:'Helvetica Neue',sans-serif;">
    <div style="max-width:480px;margin:60px auto;padding:48px 40px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:24px;">
      <div style="text-align:center;margin-bottom:32px;">
        <div style="font-size:32px;font-weight:800;background:linear-gradient(135deg,#9B59B6,#E8A0BF);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Lunex</div>
      </div>
      <h2 style="color:#fff;font-size:22px;font-weight:600;margin:0 0 12px;">Reset Password</h2>
      <p style="color:rgba(255,255,255,0.6);font-size:15px;line-height:1.6;margin:0 0 32px;">Hello ${displayName}, someone requested a password reset for your account.</p>
      <a href="${url}" style="display:block;text-align:center;padding:16px 32px;background:linear-gradient(135deg,#9B59B6,#E8A0BF);color:#fff;text-decoration:none;border-radius:14px;font-weight:600;font-size:16px;">Reset Password</a>
      <p style="color:rgba(255,255,255,0.3);font-size:12px;text-align:center;margin-top:24px;">This link expires in 1 hour. If you did not request this, your account is safe.</p>
    </div>
  </body>
  </html>
  `;
}
