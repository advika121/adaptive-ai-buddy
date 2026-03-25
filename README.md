# Study Buddy — Adaptive AI Learning Companion

A full-stack web app that uses Claude AI to explain topics at your level.

## Project Structure

```
study-buddy/
├── backend/
│   ├── server.js          # Express server + Anthropic API
│   ├── package.json
│   └── .env.example       # Copy to .env and add your API key
└── frontend/
    └── index.html         # Full UI (served by Express)
```

## Quick Start

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Set up your API key

```bash
cp .env.example .env
# Edit .env and add your Anthropic API key
```

### 3. Run the server

```bash
npm start
```

### 4. Open in browser

Visit [http://localhost:3000](http://localhost:3000)

---

## Features

- **4 study modes** — Explain, Quiz Me, Summarize, Examples
- **4 levels** — Beginner, Intermediate, Advanced, Expert
- **Markdown rendering** with syntax-highlighted code blocks
- **Session history** — click recent topics to re-run them
- **Copy button** to grab responses
- Fully responsive design

## API

`POST /api/study`

```json
{
  "topic": "recursion",
  "level": "beginner",
  "mode": "explain"
}
```

Response:
```json
{
  "response": "markdown string from Claude"
}
```
echo "# adaptive-ai-buddy" >> README.md