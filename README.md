# AI Workflow Evaluator

A web application that evaluates the quality of AI-assisted coding sessions from Markdown transcript files, powered by the Groq API.

---

## Setup Instructions

### 1. Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `backend/.env` and add your Groq API key:

```bash
cp .env.example backend/.env
```

Edit `backend/.env`:

```
GROQ_API_KEY=your_groq_api_key_here
```

### 3. Run the backend

```bash
cd backend
node server.js
```

The backend listens on `http://localhost:3001`.

### 4. Run the frontend

```bash
cd frontend
npm run dev
```

The frontend is served at `http://localhost:5173` (or the port Vite assigns).

---

## How to Add Your Own Transcripts

Export your AI coding session as a Markdown (`.md`) file from any tool (ChatGPT, Claude, Cursor, GitHub Copilot, Kiro, etc.), then simply drag and drop the file — or click to browse — in the Upload area of the app. You can upload multiple transcripts at once to compare them side by side.

Supported transcript formats:
- `Human:` / `Assistant:` markers
- `User:` / `Assistant:` markers
- Plain Markdown with no role markers (treated as a single human turn)

---

## Metrics Explained

Each transcript is scored across six dimensions (0–100), each with a confidence value (0.0–1.0):

| Metric | What it measures |
|---|---|
| **Prompt Clarity** | How clearly and precisely the human turns communicate intent to the AI |
| **Context Provision** | How well the human provides relevant background, code snippets, and constraints |
| **Iteration Efficiency** | How effectively the conversation converges on a solution without unnecessary back-and-forth |
| **Error Handling** | How well errors and unexpected AI outputs are identified and corrected |
| **Task Decomposition** | How well complex problems are broken into smaller, manageable sub-tasks |
| **AI Guidance** | How effectively the human steers the AI toward useful outputs |

The **Overall Score** (0–100) is a weighted summary of all six metrics. Scores below 60 are shown in red, 60–79 in yellow, and 80+ in green.

---

## What Makes a Good AI-Assisted Workflow?

A high-quality AI-assisted workflow starts with clarity of intent. Engineers who write precise, well-scoped prompts consistently get better results than those who rely on vague or ambiguous requests. The AI can only work with what it's given — so the more clearly you articulate the problem, the constraints, and the desired outcome, the less time you spend correcting misunderstandings downstream.

Context is equally important. Sharing relevant code snippets, error messages, file structures, or prior decisions gives the AI the grounding it needs to produce accurate, targeted suggestions. Treating the AI as a collaborator that needs to be brought up to speed — rather than an oracle that already knows everything — leads to far more productive sessions.

Effective decomposition separates strong workflows from weak ones. Engineers who break large, ambiguous tasks into concrete sub-problems tend to iterate faster and produce cleaner results. Each focused exchange builds on the last, creating a coherent chain of reasoning rather than a sprawling, hard-to-follow conversation.

Finally, good AI-assisted workflows involve active guidance and error correction. The best engineers don't passively accept the first response — they evaluate outputs critically, redirect when the AI goes off track, and refine iteratively. This back-and-forth, when done well, produces outcomes that neither the human nor the AI could have reached alone.
