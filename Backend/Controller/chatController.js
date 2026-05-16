import { generateHealthcareChatReply } from '../services/openaiChatService.js';

const chatWithOpenAI = async (req, res) => {
  try {
    const { prompt, patientId, sessionId } = req.body;

    if (!prompt || typeof prompt !== 'string' || prompt.trim() === '') {
      return res.status(400).json({ error: 'Valid prompt is required' });
    }

    const { reply, model, patientContext } = await generateHealthcareChatReply({
      prompt: prompt.trim(),
      patientId,
      sessionId,
      documentFile: req.file,
      mspId: req.headers['x-msp-id'] || 'Org1MSP',
    });

    res.json({
      success: true,
      response: reply,
      model,
      hasPatientContext: Boolean(patientContext),
    });
  } catch (error) {
    console.error('Error in chatWithOpenAI:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Internal server error',
      details: error.details || error.message,
      code: error.code || '',
      type: error.type || '',
    });
  }
};

export default chatWithOpenAI;
