import { Router } from 'express';
import crypto from 'crypto';
import {
  applyToJob,
  getApplicationsByJob,
  approveApplication,
  rejectApplication
} from '../controllers/applicationController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { upload } from '../middlewares/multer';
import Application from '../models/Application';

const router = Router();

function gerarAssinatura(id: string, exp: number, segredo: string) {
  const data = `${id}.${exp}`;
  return crypto.createHmac('sha256', segredo).update(data).digest('hex');
}

// Candidatar-se a uma vaga (upload do PDF)
router.post('/jobs/:id/apply', authMiddleware, upload.single('resume'), applyToJob);

// Listar candidaturas da vaga (para recrutador/admin)
router.get('/jobs/:id/applications', authMiddleware, getApplicationsByJob);

// Aprovar candidatura
router.post('/applications/:id/approve', authMiddleware, approveApplication);

// Rejeitar candidatura
router.post('/applications/:id/reject', authMiddleware, rejectApplication);

// Listar candidaturas feitas pelo usuário autenticado (sem passar id na URL)
router.get('/users/me/applications', authMiddleware, async (req, res) => {
  try {
    const authUserId = (req as any).userId;

    const applications = await Application.find({ userId: authUserId })
      .populate('jobId', 'title')
      .populate('userId', 'name email');

    res.json(applications);
  } catch (error) {
    console.error('Erro ao buscar candidaturas do usuário:', error);
    res.status(500).json({ message: 'Erro ao buscar candidaturas do usuário.' });
  }
});

// Gerar link seguro para baixar currículo
router.get('/applications/:id/resume-link', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const exp = Math.floor(Date.now() / 1000) + 300; // 5 minutos de validade
    const segredo = process.env.LINK_SECRET || 'chave-muito-secreta';
    const sig = gerarAssinatura(id, exp, segredo);

    const link = `${process.env.SERVER_URL || 'http://localhost:5000'}/applications/${id}/resume-download?exp=${exp}&sig=${sig}`;
    res.json({ link });
  } catch (error) {
    console.error('Erro ao gerar link:', error);
    res.status(500).json({ message: 'Erro ao gerar link.' });
  }
});

// Rota pública para download do currículo via link assinado
router.get('/applications/:id/resume-download', async (req, res) => {
  try {
    const { id } = req.params;
    const { exp, sig } = req.query;

    const segredo = process.env.LINK_SECRET || 'chave-muito-secreta';
    const now = Math.floor(Date.now() / 1000);
    const expNum = Number(exp);

    if (!exp || !sig || now > expNum) {
      return res.status(403).json({ message: 'Link expirado ou inválido.' });
    }

    const expectedSig = gerarAssinatura(id, expNum, segredo);
    if (sig !== expectedSig) {
      return res.status(403).json({ message: 'Assinatura inválida.' });
    }

    const application = await Application.findById(id);
    if (!application || !application.resumeData) {
      return res.status(404).json({ message: 'Currículo não encontrado.' });
    }

    res.set('Content-Type', application.resumeMimeType || 'application/pdf');
    res.set('Content-Disposition', `inline; filename="${application.resumeName}"`);
    res.send(application.resumeData);
  } catch (error) {
    console.error('Erro ao retornar currículo:', error);
    res.status(500).json({ message: 'Erro ao retornar currículo.' });
  }
});

export default router;
