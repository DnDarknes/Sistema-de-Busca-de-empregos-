import mongoose, { Schema, Document } from 'mongoose';

export interface IApplication extends Document {
  userId: mongoose.Types.ObjectId;
  jobId: mongoose.Types.ObjectId;
  date: Date;
  status: 'Pendente' | 'Aprovado' | 'Rejeitado';

  resumeName?: string;
  resumeMimeType?: string;
  resumeData?: Buffer;
}

const applicationSchema = new Schema<IApplication>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
  date: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ['Pendente', 'Aprovado', 'Rejeitado'],
    default: 'Pendente',
    required: true
  },

  // Novo: campos para armazenar o currículo diretamente no banco
  resumeName: { type: String },
  resumeMimeType: { type: String },
  resumeData: { type: Buffer },
});

export default mongoose.model<IApplication>('Application', applicationSchema);
