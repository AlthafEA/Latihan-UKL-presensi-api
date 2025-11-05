import { Request, Response } from 'express';
import { prisma } from '../server';
import { hashPassword } from '../utils/hash';

export const createUser = async (req: Request, res: Response) => {
  const { username, password, name, role } = req.body;
  try {
  const hashed = await hashPassword(password);
  const user = await prisma.user.create({
    data: {  
      username,
      password: hashed,
      name,
      role
    }
  });
  res.status(201).json({ id: user.id, username: user.username, name: user.name, role: user.role });
} catch (e) {
  console.error(e); 
  res.status(400).json({ error: 'Gagal membuat user' });
}
};

export const updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, role } = req.body;
  try {
    const user = await prisma.user.update({
      where: { id: Number(id) },
      data: { name, role }
    });
    res.json(user);
  } catch (e) {
    res.status(400).json({ error: 'Gagal update user' });
  }
};

export const getUserById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = await prisma.user.findUnique({ where: { id: Number(id) } });
  if (!user) return res.status(404).json({ error: 'User tidak ditemukan' });
  res.json(user);
};