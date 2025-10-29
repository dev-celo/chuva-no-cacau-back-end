import { Router } from "express";
import * as postController from "../controllers/precoCacauController.js";

const router = Router();

router.post("/", postController.criar);
router.get("/", postController.listar);

export default router;