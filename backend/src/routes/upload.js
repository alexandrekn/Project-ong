import { Router } from "express";
import fs from "node:fs/promises";
import path from "node:path";
import multer from "multer";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
});

function safeFileName(name) {
  return `${Date.now()}-${String(name || "arquivo").replace(/[^a-zA-Z0-9._-]+/g, "-")}`;
}

router.post("/", requireAuth, upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Nenhum arquivo enviado." });

    if (!req.file.mimetype.startsWith("image/")) {
      return res.status(400).json({ message: "Envie apenas imagens." });
    }

    const uploadDir = process.env.UPLOAD_DIR || "uploads";
    await fs.mkdir(uploadDir, { recursive: true });

    const fileName = safeFileName(req.file.originalname);
    const filePath = path.join(uploadDir, fileName);

    await fs.writeFile(filePath, req.file.buffer);

    const publicApiUrl = process.env.PUBLIC_API_URL || `http://localhost:${process.env.PORT || 3333}`;

    res.status(201).json({
      url: `${publicApiUrl}/uploads/${fileName}`,
      fileName,
    });
  } catch (error) {
    next(error);
  }
});

export default router;