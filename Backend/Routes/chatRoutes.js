import express from 'express';
import chatWithOpenAI from '../Controller/chatController.js';
const router = express.Router();
router.post('/chat', chatWithOpenAI);

export default router;
