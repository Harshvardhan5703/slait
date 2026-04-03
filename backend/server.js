require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { evaluate } = require('./evaluator');

// Validate required environment variables at startup
if (!process.env.GROQ_API_KEY) {
  console.error('Error: GROQ_API_KEY environment variable is not set. Please add it to your .env file.');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// POST /evaluate — evaluate a single transcript
app.post('/evaluate', async (req, res, next) => {
  try {
    const { filename, content } = req.body;

    if (!filename || content === undefined) {
      return res.status(400).json({ error: 'Request must include filename and content fields.' });
    }

    const result = await evaluate(filename, content);

    if (result.error) {
      const status = result.status || 502;
      return res.status(status).json({ filename, error: result.error });
    }

    return res.status(200).json({ filename, evaluation: result.evaluation });
  } catch (err) {
    next(err);
  }
});

// Global error middleware
app.use((err, req, res, next) => {
  console.error('Unexpected server error:', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

app.listen(PORT, () => {
  console.log(`AI Workflow Evaluator backend running on port ${PORT}`);
});

module.exports = app;
