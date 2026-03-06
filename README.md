# ResuView

> AI-Powered Resume Builder & Interview Simulator Platform

## Overview

ResuView is a full-stack platform that helps job seekers prepare for interviews and build professional resumes using AI. It features:

- **AI Interview Simulator** — Practice DSA, System Design, Behavioral, Technical, and HR interviews with real-time AI evaluation
- **Smart Resume Builder** — Create ATS-optimized resumes with AI-generated bullet points and summaries
- **Code Editor** — Write and submit code answers with Monaco editor during coding interviews
- **Performance Analytics** — Track your progress, identify skill gaps, and follow an AI-generated learning roadmap
- **Mock Offer Letters** — Score 80%+ and receive a mock offer letter to boost your confidence

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 19, Vite, TailwindCSS 4, Zustand, Framer Motion, Recharts, Monaco Editor |
| **Backend** | Node.js, Express, MongoDB/Mongoose, Socket.io |
| **AI** | Google Gemini 2.0 Flash (chat completions, voice transcription) |
| **Auth** | JWT (access + refresh tokens), bcrypt, email verification |
| **Other** | PDFKit, docx, Nodemailer, Swagger, Sentry, Zod validation |

## Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)

### Installation

```bash
# Clone the repo
git clone https://github.com/your-username/resuview.git
cd resuview

# Install all dependencies (root + server + client)
npm run install:all
```

### Environment Variables

1. Copy the example env files:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

2. Fill in the required values in `server/.env`:
```
MONGODB_URI=mongodb://localhost:27017/resuview
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-secret
GEMINI_API_KEY=AIza...         # Optional: enables AI features (free at https://aistudio.google.com/apikey)
SMTP_HOST=smtp.gmail.com       # Optional: enables email
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### Development

```bash
# Start both client and server in development mode
npm run dev

# Or start individually
npm run server   # Backend on http://localhost:5000
npm run client   # Frontend on http://localhost:5173
```

### API Documentation

Once the server is running, visit: **http://localhost:5000/api/docs**

## Project Structure

```
├── client/                  # React frontend (Vite)
│   └── src/
│       ├── components/      # Reusable UI components
│       ├── pages/           # Route pages
│       ├── store/           # Zustand state stores
│       ├── services/        # API client (Axios)
│       └── ...
├── server/                  # Express backend
│   └── src/
│       ├── controllers/     # Route handlers
│       ├── models/          # Mongoose schemas
│       ├── routes/          # API routes
│       ├── services/        # Business logic (AI, auth, email)
│       ├── validators/      # Zod input validation schemas
│       ├── middleware/       # Auth, error handling, rate limiting
│       └── ...
└── package.json             # Root monorepo scripts
```

## Key Features

### AI Features (requires GEMINI_API_KEY)
When a Google Gemini API key is configured, these features are AI-powered:
- Interview question generation (context-aware, based on resume)
- Answer evaluation (technical accuracy, communication, problem-solving)
- Resume bullet point generation
- Professional summary writing
- Keyword extraction from job descriptions
- Voice transcription (Gemini multimodal audio)

When no API key is present, all features gracefully fall back to rule-based heuristics and static question banks.

### Auth Flow
- Register → Email verification → Login
- JWT access tokens (15m) + secure httpOnly refresh tokens (7d)
- Forgot password → Reset via email link
- Account locking after failed attempts

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start client + server concurrently |
| `npm run server` | Start backend only |
| `npm run client` | Start frontend only |
| `npm run build` | Build client for production |
| `npm start` | Start production server |
| `npm test` | Run tests |

## License

MIT
