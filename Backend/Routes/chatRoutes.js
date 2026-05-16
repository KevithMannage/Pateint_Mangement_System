import express from 'express';
import multer from 'multer';
import chatWithOpenAI from '../Controller/chatController.js';

const router = express.Router();
const upload = multer({
  dest: '/tmp/',
  limits: { fileSize: 10 * 1024 * 1024 },
});

router.post('/chat', upload.single('document'), chatWithOpenAI);

export default router;
