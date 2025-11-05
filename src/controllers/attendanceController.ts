import { Request, Response } from 'express';
import { prisma } from '../server';

// POST /api/attendance
export const recordAttendance = async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const { status } = req.body; // "hadir", "izin", dll

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const existing = await prisma.attendance.findFirst({
    where: {
      userId,
      date: { gte: today, lt: new Date(today.getTime() + 86400000) }
    }
  });

  if (existing) {
    return res.status(400).json({ error: 'Presensi hari ini sudah dilakukan' });
  }

  const attendance = await prisma.attendance.create({
    data: { userId, status }
  });
  res.status(201).json(attendance);
};

// GET /api/attendance/history/:user_id
export const getAttendanceHistory = async (req: Request, res: Response) => {
  const { user_id } = req.params;
  const history = await prisma.attendance.findMany({
    where: { userId: Number(user_id) },
    orderBy: { date: 'desc' }
  });
  res.json(history);
};

// GET /api/attendance/summary/:user_id
export const getMonthlySummary = async (req: Request, res: Response) => {
  const { user_id } = req.params;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const records = await prisma.attendance.findMany({
    where: {
      userId: Number(user_id),
      date: { gte: startOfMonth, lte: endOfMonth }
    }
  });

  const totalDays = records.length;
  const hadir = records.filter(r => r.status === 'hadir').length;

  res.json({
    user_id: Number(user_id),
    month: now.toLocaleString('id-ID', { month: 'long', year: 'numeric' }),
    totalDays,
    hadir,
    persentase: totalDays ? Math.round((hadir / totalDays) * 100) : 0
  });
};

// POST /api/attendance/analysis
export const analyzeAttendance = async (req: Request, res: Response) => {
  const { startDate, endDate, role } = req.body;

  const where: any = {
    date: {
      gte: new Date(startDate),
      lte: new Date(endDate)
    }
  };

  if (role) {
    where.user = { role };
  }

  const attendances = await prisma.attendance.findMany({
    where,
    include: { user: { select: { id: true, name: true, role: true } } },
    orderBy: { date: 'asc' }
  });

  // Kelompokkan per user
  const analysis: any = {};
  attendances.forEach(a => {
    if (!analysis[a.userId]) {
      analysis[a.userId] = {
        user: a.user,
        total: 0,
        hadir: 0
      };
    }
    analysis[a.userId].total++;
    if (a.status === 'hadir') analysis[a.userId].hadir++;
  });

  const result = Object.values(analysis).map((item: any) => ({
    ...item,
    persentase: item.total ? Math.round((item.hadir / item.total) * 100) : 0
  }));

  res.json(result);
};