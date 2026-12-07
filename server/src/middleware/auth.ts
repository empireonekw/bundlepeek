import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User } from '../models/User';
import { HttpError } from '../utils/HttpError';

export interface AuthUser {
  id: string;
  role: 'customer' | 'admin';
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const AUTH_COOKIE = 'token';
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function issueSession(res: Response, user: AuthUser): void {
  const token = jwt.sign({ id: user.id, role: user.role }, env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie(AUTH_COOKIE, token, {
    httpOnly: true, // not readable by JavaScript → protects against XSS token theft
    secure: env.isProd,
    sameSite: 'lax',
    maxAge: MAX_AGE_MS,
    path: '/',
  });
}

export function clearSession(res: Response): void {
  res.clearCookie(AUTH_COOKIE, { path: '/' });
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = req.cookies?.[AUTH_COOKIE];
  if (token) {
    try {
      const payload = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload & AuthUser;
      req.user = { id: payload.id, role: payload.role };
    } catch {
      /* invalid / expired token → treat as guest */
    }
  }
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  optionalAuth(req, res, () => {
    if (!req.user) return next(new HttpError(401, 'Please sign in'));
    next();
  });
}

/** Re-checks the role in the database so a demoted admin loses access immediately. */
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  requireAuth(req, res, async (err?: unknown) => {
    if (err) return next(err);
    try {
      const user = await User.findById(req.user!.id).select('role').lean();
      if (!user || user.role !== 'admin') return next(new HttpError(403, 'Admin access required'));
      next();
    } catch (e) {
      next(e);
    }
  });
}
