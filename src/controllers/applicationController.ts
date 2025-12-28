import { Request, Response } from "express";
import fs from "fs";
import Application from "../models/Application";
import User from "../models/User";
import Job from "../models/Job";

// ✅ Candidatar-se a uma vaga (com currículo PDF no banco)
export const applyToJob = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const jobId = req.params.id;

    const user = await User.findById(userId);
    if (!user || user.role !== 'usuario') {
      return res.status(403).json({ message: 'Apenas candidatos podem aplicar.' });
    }

    const file = req.file;
    if (!file || file.mimetype !== 'application/pdf' || file.size > 10 * 1024 * 1024) {
      return res.status(400).json({ message: 'Currículo inválido. Envie um PDF de até 10MB.' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      // Deletar arquivo temporário antes de retornar erro
      fs.unlink(file.path, (err) => {
        if (err) console.error('Erro ao deletar arquivo temporário:', err);
      });
      return res.status(404).json({ message: 'Vaga não encontrada.' });
    }

    const existing = await Application.findOne({ userId, jobId });
    if (existing) {
      // Deletar arquivo temporário antes de retornar erro
      fs.unlink(file.path, (err) => {
        if (err) console.error('Erro ao deletar arquivo temporário:', err);
      });
      return res.status(400).json({ message: 'Você já se candidatou a essa vaga.' });
    }

    const resumeBuffer = fs.readFileSync(file.path);

    const app = new Application({
      userId,
      jobId,
      resumeName: file.originalname,
      resumeMimeType: file.mimetype,
      resumeData: resumeBuffer,
    });

    await app.save();

    // Deletar arquivo temporário após salvar no banco
    fs.unlink(file.path, (err) => {
      if (err) console.error('Erro ao deletar arquivo temporário:', err);
    });

    return res.status(201).json({ message: 'Candidatura enviada com sucesso!' });
  } catch (error: any) {
    console.error('Erro ao se candidatar:', error);
    return res.status(500).json({ message: 'Erro ao se candidatar à vaga.', error: error.message });
  }
};

// ✅ Obter candidaturas por vaga
export const getApplicationsByJob = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const jobId = req.params.id;

    const job = await Job.findById(jobId);
    if (!job || !job.createdBy || job.createdBy.toString() !== userId) {
      return res.status(403).json({ message: 'Você não tem permissão para acessar essas candidaturas.' });
    }

    const applications = await Application.find({ jobId })
      .populate('userId', 'name email')
      .sort({ date: -1 });

    return res.status(200).json(applications);
  } catch (error: any) {
    console.error('Erro ao buscar candidaturas:', error);
    return res.status(500).json({ message: 'Erro ao buscar candidaturas.', error: error.message });
  }
};

// ✅ Aprovar candidatura
export const approveApplication = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const appId = req.params.id;

    const application = await Application.findById(appId).populate({
      path: 'jobId',
      select: 'createdBy'
    });

    if (!application) {
      return res.status(404).json({ message: 'Candidatura não encontrada.' });
    }

    const job = application.jobId as any;
    if (!job || job.createdBy.toString() !== userId) {
      return res.status(403).json({ message: 'Você não tem permissão para essa ação.' });
    }

    application.status = 'Aprovado';
    await application.save();

    return res.status(200).json({ message: 'Candidatura aprovada.' });
  } catch (error: any) {
    console.error('Erro ao aprovar candidatura:', error);
    return res.status(500).json({ message: 'Erro ao aprovar candidatura.', error: error.message });
  }
};

// ✅ Rejeitar candidatura
export const rejectApplication = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const appId = req.params.id;

    const application = await Application.findById(appId).populate({
      path: 'jobId',
      select: 'createdBy'
    });

    if (!application) {
      return res.status(404).json({ message: 'Candidatura não encontrada.' });
    }

    const job = application.jobId as any;
    if (!job || job.createdBy.toString() !== userId) {
      return res.status(403).json({ message: 'Você não tem permissão para essa ação.' });
    }

    application.status = 'Rejeitado';
    await application.save();

    return res.status(200).json({ message: 'Candidatura rejeitada.' });
  } catch (error: any) {
    console.error('Erro ao rejeitar candidatura:', error);
    return res.status(500).json({ message: 'Erro ao rejeitar candidatura.', error: error.message });
  }
};
