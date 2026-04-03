const axios = require('axios');

const SYSTEM_PROMPT = [
  'You are an expert evaluator of AI-assisted software engineering workflows.',
  'You will be given a transcript of a coding session between a human engineer and an AI assistant.',
  '',
  'Analyze the transcript and return ONLY a valid JSON object (no markdown, no explanation, no backticks) with this exact structure:',
  '{',
  '  "overallScore": <0-100>,',
  '  "metrics": {',
  '    "promptClarity": { "score": <0-100>, "confidence": <0.0-1.0>, "notes": "<1-2 sentences>" },',
  '    "contextProvision": { "score": <0-100>, "confidence": <0.0-1.0>, "notes": "<1-2 sentences>" },',
  '    "iterationEfficiency": { "score": <0-100>, "confidence": <0.0-1.0>, "notes": "<1-2 sentences>" },',
  '    "errorHandling": { "score": <0-100>, "confidence": <0.0-1.0>, "notes": "<1-2 sentences>" },',
  '    "taskDecomposition": { "score": <0-100>, "confidence": <0.0-1.0>, "notes": "<1-2 sentences>" },',
  '    "aiGuidance": { "score": <0-100>, "confidence": <0.0-1.0>, "notes": "<1-2 sentences>" }',
  '  },',
  '  "phases": ["planning", "implementation", "debugging"],',
  '  "strengths": ["<strength 1>", "<strength 2>"],',
  '  "improvements": ["<improvement 1>", "<improvement 2>"],',
  '  "summary": "<3-4 sentence overall summary>"',
  '}',
  'Be fair, specific, and grounded in what you actually observe in the transcript.',
  'Return ONLY the JSON. No explanation. No markdown. No backticks.',
].join('\n');

/**
 * Parse a transcript string into an ordered list of turns.
 * Supports Human:/User:/Assistant: markers, or plain Markdown (single human turn).
 *
 * @param {string} content
 * @returns {{ role: "human" | "assistant", content: string }[]}
 */
function parseTranscript(content) {
  const markerRegex = /^(Human|User|Assistant):\s*/m;

  if (!markerRegex.test(content)) {
    return [{ role: 'human', content }];
  }

  const parts = content.split(/^(Human|User|Assistant):/m);
  // parts: [ leading, role, text, role, text, ... ]

  const turns = [];
  for (let i = 1; i < parts.length; i += 2) {
    const marker = parts[i];
    const text = parts[i + 1] !== undefined ? parts[i + 1] : '';
    const role = marker === 'Assistant' ? 'assistant' : 'human';
    turns.push({ role, content: text });
  }

  return turns;
}

/**
 * Convert an array of turns into a readable transcript string for the prompt.
 *
 * @param {{ role: "human" | "assistant", content: string }[]} turns
 * @returns {string}
 */
function buildPrompt(turns) {
  return turns
    .map((turn) => {
      const label = turn.role === 'human' ? 'Human' : 'Assistant';
      return `${label}: ${turn.content}`;
    })
    .join('\n\n');
}

/**
 * POST the prompt to the Groq API and return the raw response string.
 * On HTTP error: returns { error, status: 502 }
 * On timeout/unreachable: returns { error, status: 504 }
 *
 * @param {string} prompt
 * @returns {Promise<string | { error: string, status: number }>}
 */
async function callGroq(prompt) {
  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.3-70b-versatile',
        temperature: 0.3,
        max_tokens: 1500,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt },
        ],
      },
      {
        timeout: 30000,
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.choices[0].message.content;
  } catch (err) {
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      return { error: 'Groq API request timed out', status: 504 };
    }
    if (err.response) {
      const status = err.response.status;
      const message =
        (err.response.data && err.response.data.error && err.response.data.error.message) ||
        err.response.statusText ||
        'Unknown error';
      return { error: `Groq API error: ${status} ${message}`, status: 502 };
    }
    // Network unreachable or other connection error
    return { error: 'Groq API request timed out', status: 504 };
  }
}

/**
 * Strip surrounding ```json or ``` fences from a raw string.
 *
 * @param {string} raw
 * @returns {string}
 */
function stripFences(raw) {
  return raw.replace(/^```(?:json)?\s*\n?([\s\S]*?)\n?```\s*$/, '$1').trim();
}

const REQUIRED_METRIC_KEYS = [
  'promptClarity',
  'contextProvision',
  'iterationEfficiency',
  'errorHandling',
  'taskDecomposition',
  'aiGuidance',
];

/**
 * Validate a parsed Groq response against the Evaluation schema.
 * Returns { error } on failure (does NOT throw).
 *
 * @param {object} parsed
 * @returns {{ error: string } | null} null means valid
 */
function validateEvaluation(parsed) {
  if (!parsed || typeof parsed !== 'object') {
    return { error: 'Groq response was malformed: response is not an object' };
  }

  // overallScore: integer 0-100
  if (
    typeof parsed.overallScore !== 'number' ||
    !Number.isInteger(parsed.overallScore) ||
    parsed.overallScore < 0 ||
    parsed.overallScore > 100
  ) {
    return { error: 'Groq response was malformed: overallScore must be an integer between 0 and 100' };
  }

  // metrics object with all 6 keys
  if (!parsed.metrics || typeof parsed.metrics !== 'object') {
    return { error: 'Groq response was malformed: metrics is missing or not an object' };
  }

  for (const key of REQUIRED_METRIC_KEYS) {
    const metric = parsed.metrics[key];
    if (!metric || typeof metric !== 'object') {
      return { error: `Groq response was malformed: metrics.${key} is missing` };
    }
    if (
      typeof metric.score !== 'number' ||
      !Number.isInteger(metric.score) ||
      metric.score < 0 ||
      metric.score > 100
    ) {
      return { error: `Groq response was malformed: metrics.${key}.score must be an integer between 0 and 100` };
    }
    if (
      typeof metric.confidence !== 'number' ||
      metric.confidence < 0 ||
      metric.confidence > 1
    ) {
      return { error: `Groq response was malformed: metrics.${key}.confidence must be a float between 0.0 and 1.0` };
    }
    if (typeof metric.notes !== 'string' || metric.notes.trim() === '') {
      return { error: `Groq response was malformed: metrics.${key}.notes must be a non-empty string` };
    }
  }

  // phases, strengths, improvements: arrays
  if (!Array.isArray(parsed.phases)) {
    return { error: 'Groq response was malformed: phases must be an array' };
  }
  if (!Array.isArray(parsed.strengths)) {
    return { error: 'Groq response was malformed: strengths must be an array' };
  }
  if (!Array.isArray(parsed.improvements)) {
    return { error: 'Groq response was malformed: improvements must be an array' };
  }

  // summary: string
  if (typeof parsed.summary !== 'string') {
    return { error: 'Groq response was malformed: summary must be a string' };
  }

  return null;
}

/**
 * Evaluate a transcript using the Groq API.
 *
 * @param {string} filename
 * @param {string} content
 * @returns {Promise<{ evaluation: object } | { error: string, status?: number }>}
 */
async function evaluate(filename, content) {
  // 1. Parse transcript into turns
  const turns = parseTranscript(content);

  // 2. Build prompt
  const prompt = buildPrompt(turns);

  // 3. Call Groq
  const raw = await callGroq(prompt);
  if (raw && typeof raw === 'object' && raw.error) {
    return raw;
  }

  // 4. Strip fences
  const clean = stripFences(raw);

  // 5. Parse JSON
  let parsed;
  try {
    parsed = JSON.parse(clean);
  } catch (e) {
    return { error: 'Groq response could not be parsed as JSON', status: 502 };
  }

  // 6. Validate
  const validationError = validateEvaluation(parsed);
  if (validationError) {
    return { ...validationError, status: 502 };
  }

  // 7. Return evaluation
  return { evaluation: parsed };
}

module.exports = { evaluate, parseTranscript, buildPrompt, stripFences, validateEvaluation };
