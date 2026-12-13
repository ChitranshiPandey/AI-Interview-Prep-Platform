# InterviewSaathi AI

An AI-powered interview preparation platform. Upload your resume, choose a target role, and practise personalised interview rounds: MCQ, coding, behavioral and voice. Every answer is scored, and your progress is tracked in one place.

**Live demo:** https://ai-interview-prep-platform-ij1b.vercel.app

> The backend runs on a free Render instance, so the first request after a period of inactivity can take about a minute while the server wakes up.

---

## Screenshots

### Login

<img src="docs/screenshots/login.png" alt="Login page" width="800" />

### Dashboard

<img src="docs/screenshots/dashboard.png" alt="Dashboard with resume upload and target role" width="800" />

### MCQ round

<img src="docs/screenshots/mcq.png" alt="MCQ quiz" width="800" />

### Coding round

<img src="docs/screenshots/coding.png" alt="Coding round with editor and test cases" width="800" />

### Behavioral round

<img src="docs/screenshots/behavioral.png" alt="Behavioral round with AI feedback" width="800" />

### Voice interview

<img src="docs/screenshots/voice.png" alt="Voice interview with live transcript" width="800" />

### Performance

<img src="docs/screenshots/performance.png" alt="Performance page with charts" width="800" />

---

## Features

- **Resume-based questions:** upload a PDF resume and the app extracts the text and skills, then generates questions from your own projects and skills.
- **Four interview rounds:**
  - **MCQ:** 5 technical multiple-choice questions with explanations.
  - **Coding:** one AI-generated problem with 3 test cases. Write JavaScript or Python and run it in a sandbox through Judge0.
  - **Behavioral:** written answers scored 0 to 100 on clarity, STAR structure and relevance, with one line of feedback.
  - **Voice:** speak your answers. The browser transcribes them, filler words are counted and the AI scores the content.
- **Performance tracking:** history and charts of your attempts.
- **Authentication:** signup and login with bcrypt-hashed passwords and JWT sessions.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS, React Router, React Hook Form, Zod, Recharts, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas with Mongoose |
| AI | Groq API (`openai/gpt-oss-120b`) |
| Code execution | Judge0 |
| Speech | Web Speech API (browser) |
| Auth | JWT, bcryptjs |
| File handling | Multer, pdf-parse |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

## How it works

```
React app (Vercel)  --REST + JWT-->  Express API (Render)  --->  MongoDB Atlas
                                           |
                                           +--->  Groq API (questions, scoring)
                                           +--->  Judge0 (sandboxed code execution)
```

1. The user signs up and uploads a PDF resume. The server extracts the text and skills.
2. The user enters a target role. The AI generates 8 questions (4 technical, 4 behavioral).
3. Each round sends a prompt built from the resume and role to Groq and asks for strict JSON.
4. Answers are scored, saved as attempts and shown on the Performance page.

## Getting started

### Prerequisites

- Node.js 22 or later
- A MongoDB Atlas cluster (the free tier works)
- A [Groq](https://console.groq.com) API key

### 1. Clone the repository

```bash
git clone https://github.com/ChitranshiPandey/AI-Interview-Prep-Platform.git
cd AI-Interview-Prep-Platform
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create `server/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
GROQ_API_KEY=your_groq_api_key
CLIENT_URL=http://localhost:5173

# Optional
JUDGE0_URL=https://ce.judge0.com
```

Generate a strong `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the server:

```bash
npm run dev
```

### 3. Set up the frontend

Open a second terminal:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the app:

```bash
npm run dev
```

Open http://localhost:5173.

## Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `MONGO_URI` | server | MongoDB connection string |
| `JWT_SECRET` | server | Secret used to sign login tokens |
| `GROQ_API_KEY` | server | Groq API key for the AI features |
| `CLIENT_URL` | server | Frontend address allowed by CORS |
| `JUDGE0_URL` | server (optional) | Judge0 instance used to run code |
| `PORT` | server (optional) | Port to listen on (defaults to 5000) |
| `VITE_API_URL` | client | Backend API base URL, including `/api` |

## API overview

| Area | Endpoints | Auth |
| --- | --- | --- |
| Auth | `POST /api/auth/signup`, `POST /api/auth/login` | Public |
| Resume | `POST /api/resume/upload`, `GET /api/resume` | JWT |
| Questions | `POST /api/questions/generate`, `GET /api/questions/latest` | JWT |
| MCQ | `POST /api/mcq/generate`, `POST /api/mcq/submit`, `GET /api/mcq/history` | JWT |
| Coding | `POST /api/coding/generate`, `/run`, `/submit`, `GET /api/coding/history` | JWT |
| Behavioral | `POST /api/behavioral/submit`, `GET /api/behavioral/history` | JWT |
| Voice | `POST /api/voice/submit`, `GET /api/voice/history` | JWT |

Protected routes expect an `Authorization: Bearer <token>` header.

## Project structure

```
AI-Interview-Prep-Platform/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── components/     # Navbar, ResumeUpload, ProtectedRoute, ...
│       ├── context/        # Auth context
│       ├── pages/          # Login, Dashboard, MCQ, Coding, Behavioral, Voice, Performance
│       └── services/       # Axios API client
├── server/                 # Express backend
│   ├── config/             # Database and AI client setup
│   ├── controllers/        # Request handlers
│   ├── middleware/         # JWT auth and file upload
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API routes
│   ├── services/           # Groq and Judge0 integrations
│   ├── utils/              # Skill extraction, email helper
│   └── server.js
└── docs/screenshots/       # Images used in this README
```

## Deployment

- **Backend (Render):** root directory `server`, build command `npm install`, start command `npm start`. Add `MONGO_URI`, `JWT_SECRET`, `GROQ_API_KEY`, `CLIENT_URL` and `NODE_VERSION` as environment variables.
- **Frontend (Vercel):** root directory `client`, Vite preset, with `VITE_API_URL` set to the Render API address ending in `/api`. A `vercel.json` rewrite sends all routes to `index.html` so page refreshes work.
- **Database (MongoDB Atlas):** allow the hosting provider's IP addresses in Network Access.

## Known limitations and roadmap

- [ ] Email verification (the code is scaffolded but not enabled)
- [ ] Voice interview results on the Performance page
- [ ] Rate limiting and stricter server-side input validation
- [ ] Automated tests
- [ ] More languages in the coding round

## Author

**Chitranshi Pandey**

- GitHub: [ChitranshiPandey](https://github.com/ChitranshiPandey)
- LinkedIn: [chitranshi-pandey](https://linkedin.com/in/chitranshi-pandey)
- Portfolio: [portfolio-two-rose-98.vercel.app](https://portfolio-two-rose-98.vercel.app)