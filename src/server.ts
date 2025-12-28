import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes";
import jobRoutes from "./routes/jobRoutes";
import applicationRoutes from "./routes/applicationRoutes";

dotenv.config();

const app = express();

// Converte a porta para número, ou usa 5000 se não definida
const PORT = process.env.PORT ? Number(process.env.PORT) : 5000;

mongoose.set('strictQuery', false);
mongoose.connect(process.env.MONGO_URI!)
  .then(() => {
    console.log("Conectado ao MongoDB Atlas");
    // Escuta em 0.0.0.0 para aceitar conexões externas
    app.listen(PORT, '0.0.0.0', () => console.log(`Servidor rodando na porta ${PORT}`));
  })
  .catch(err => console.error("Erro ao conectar ao MongoDB:", err.message));

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rotas
app.use("/auth", authRoutes);
app.use("/jobs", jobRoutes);
app.use("/", applicationRoutes);
