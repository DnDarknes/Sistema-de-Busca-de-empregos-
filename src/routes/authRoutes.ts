import express from 'express';
import {
  register,
  login,
  getProfile,
  updateProfile,
  patchProfile,
  deleteProfile,
  registerAdmin,
} from '../controllers/authController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { authorizeSelfOrAdmin } from '../middlewares/authorizeSelfOrAdmin';
import { authorizeRoles } from '../middlewares/authorizeRoles';

const router = express.Router();

// Registrar novo usuário
router.post('/register', register);

// Registrar admin (apenas admin pode criar outro admin)
router.post('/register/admin', authMiddleware, authorizeRoles('admin'), registerAdmin);

// Login
router.post('/login', login);

// Pegar dados do perfil do usuário logado (sem precisar passar id)
router.get('/profile', authMiddleware, getProfile);

// Atualizar perfil do usuário logado (sem precisar passar id)
router.put('/profile', authMiddleware, updateProfile);

// Atualizar parcialmente perfil de usuário (com id) - somente dono ou admin
router.patch('/profile/:id', authMiddleware, authorizeSelfOrAdmin, patchProfile);

// Deletar usuário (com id) - somente dono ou admin
router.delete('/profile/:id', authMiddleware, authorizeSelfOrAdmin, deleteProfile);

export default router;
