import { Router } from "express";
import { createUser, updateUser, getUserById } from "../controllers/userController";
import { authenticate } from "../middlewares/auth";

const router = Router();
router.post('/', createUser);
router.put('/:id', authenticate, updateUser);
router.get('/:id', authenticate, getUserById);
export default router;