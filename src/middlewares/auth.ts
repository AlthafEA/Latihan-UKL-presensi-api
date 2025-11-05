import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/auth';

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token tidak diberikan' });
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token?.toString() || '');
  if (!decoded) {
    return res.status(401).json({ error: 'Token tidak valid' });
  }

  (req as any).user = decoded;
  next();
};