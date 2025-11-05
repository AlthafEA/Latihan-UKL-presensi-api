import { Router } from "express";
import { 
  recordAttendance, 
  getAttendanceHistory, 
  getMonthlySummary, 
  analyzeAttendance 
} from '../controllers/attendanceController';
import { authenticate } from "../middlewares/auth";

const router = Router();
router.post('/', authenticate, recordAttendance);
router.get('/history/:user_id', authenticate, getAttendanceHistory);
router.get('/summary/:user_id', authenticate, getMonthlySummary);
router.post('/analysis', authenticate, analyzeAttendance);
export default router;