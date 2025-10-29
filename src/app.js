import express from "express";
import cors from "cors";
import climaRoutes from "./routes/climaRoutes.js";
import noticiasRoutes from "./routes/noticiasRoute.js";
import cotacaoRoutes from "./routes/cotacaoRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import precoCacau from "./routes/precoCacau.js";

const app = express();

// Middlewares globais
app.use(cors());
app.use(express.json());

// Rotas
app.use("/api/clima", climaRoutes);
app.use("/api/noticias", noticiasRoutes);
app.use("/api/cotacao", cotacaoRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/preco-cacau", precoCacau);

export default app;
