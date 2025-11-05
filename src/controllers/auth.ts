import { Request, Response } from 'express';
import { prisma } from '../server';
import { comparePassword } from '../utils/hash';
import { generateToken } from '../utils/auth';

export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body;

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) return res.status(404).json({ error: 'User tidak ditemukan' });

  const isValid = await comparePassword(password, user.password);
  if (!isValid) return res.status(401).json({ error: 'Password salah' });

  const token = generateToken(user.id);
  res.json({ token, user: { id: user.id, username: user.username, name: user.name, role: user.role } });
};