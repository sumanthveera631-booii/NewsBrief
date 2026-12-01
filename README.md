# NewsBrief

NewsBrief is a full-stack current-affairs learning platform built for Indian competitive exam aspirants preparing for **UPSC**, **Banking**, and **SSC CGL**. It combines automated RSS news ingestion, multi-tier AI enrichment with a deterministic **PYQ-grounded scoring engine**, keyword-accurate search, gamified active-recall quizzes, and spaced-repetition revision in an **Editorial Newspaper Dark Theme**.

---

## Key Features

- **Exam-Mode Filtering (`UPSC`, `Banking`, `SSC CGL`)**: Switch exam context from the dashboard or search filters with automatic normalization of legacy `BANKING` and `SSC` article tags so all relevant briefings stay visible.
- **PYQ-Grounded Scoring Engine (`backend/config/pyqPatterns.js` + `examMetrics`)**: Computes exam-specific **Importance (`IMP`, 15–96)**, **Exam Probability (`PROB`, 10–94)**, and `pyqTopic` per exam (`UPSC`, `Banking`, `SSC CGL`) using historical PYQ topic weights, trend multipliers, word-boundary keyword matchers, and low-yield penalties—serving as a deterministic local fallback whenever AI API quotas are exhausted.
- **Multi-Style Briefings & AI Study Assistant**: Read 15-second bullet summaries, 100-word summaries, or structured deep dives, and trigger on-demand AI explanations, flashcards, MCQs, memory tricks, and translations via the article reader drawer.
- **Strict Keyword & Faceted Search**: 300ms debounced search across titles, summaries, body content, and tags combined via `$and` logic with exam mode, IST date filters (`Today`, `Yesterday`, `Previous News`, date ranges), publisher source, and topic filters.
- **Bookmarks, Gamified Quizzes & Spaced Repetition**: Save articles to `/bookmarks`, complete daily MCQs to earn XP, streaks, and achievement badges, and schedule articles into `daily`, `weekly`, and `monthly` spaced-repetition queues.
- **Authentication & Admin Operations**: Local email/password auth and Google OAuth 2.0 backed by MongoDB sessions, plus an admin panel (`/admin`) for system metrics and manual pipeline triggers.

---

## Editorial Newspaper Dark Theme

| Role | Color | Hex |
| :--- | :--- | :--- |
| Primary Background | Deep Ink Charcoal | `#181715` |
| Elevated Surface (cards, sidebars, modals, inputs) | Warm Slate Gray | `#23211E` |
| Hairline Dividers (1px press-rule borders) | Press Rule Gray | `#36332E` |
| Primary Headlines | Warm Parchment | `#EFECE6` |
| Body Copy | Soft Newsprint | `#D2CEC6` |
| Muted Metadata (timestamps, read time, tags) | Faded Lead | `#8E8980` |
| Editorial Accent (active tabs, links, primary CTAs) | Terracotta Rust | `#C85A32` |
| Secondary Accent (bookmarks, highlights, `IMP` badges) | Brass Ochre | `#D4A359` |

- **Typography**: **Lora** (serif) for article headlines and body reading copy (`1.65`–`1.75` line height); **Inter** (sans-serif) for navigation, badges, buttons, and metadata.

---

## Tech Stack

### Frontend (`frontend/package.json`)
- **Framework & Build**: `react` (`^19.2.6`), `react-dom` (`^19.2.6`), `vite` (`^8.0.12`), `@vitejs/plugin-react` (`^6.0.1`)
- **Routing & State**: `react-router-dom` (`^7.17.0`), `zustand` (`^5.0.14`)
- **Styling & UI**: `tailwindcss` (`^4.3.1`), `@tailwindcss/vite` (`^4.3.1`), `clsx` (`^2.1.1`), `tailwind-merge` (`^3.6.0`), `lucide-react` (`^1.18.0`), `framer-motion` (`^12.40.0`), `canvas-confetti` (`^1.9.4`)
- **Forms & Validation**: `react-hook-form` (`^7.79.0`), `@hookform/resolvers` (`^5.4.0`), `zod` (`^4.4.3`)

### Backend (`backend/package.json`)
- **Runtime & Server**: Node.js (`18+`), `express` (`^4.19.2`), `cors` (`^2.8.5`), `dotenv` (`^16.4.5`)
- **Database & Sessions**: `mongoose` (`^8.4.1`), `express-session` (`^1.18.0`), `connect-mongo` (`^5.1.0`)
- **Authentication**: `passport` (`^0.7.0`), `passport-local` (`^1.0.0`), `passport-google-oauth20` (`^2.0.0`), `bcryptjs` (`^2.4.3`)
- **Ingestion, AI & Scheduling**: `rss-parser` (`^3.13.0`), `cheerio` (`^1.0.0`), `axios` (`^1.17.0`), `@google/generative-ai` (`^0.21.0`), `node-cron` (`^3.0.3`), `resend` (`^3.2.0`), `zod` (`^3.23.8`)

---

## Project Directory & Frontend Inventory

```text
NewsBrief/
├── backend/
│   ├── config/
│   │   ├── db.js                       # MongoDB connection setup via Mongoose
│   │   ├── passport.js                 # Local and Google OAuth 2.0 Passport strategies
│   │   └── pyqPatterns.js              # PYQ topic weightages, keyword rules, and deterministic scorer
│   ├── cron/
│   │   ├── pipeline.js                 # Daily scrape orchestration and startup bootup trigger
│   │   └── pipelineCron.js             # Scheduled cron job definition for daily ingestion
│   ├── middleware/
│   │   └── auth.js                     # Route authentication and admin authorization guards
│   ├── models/
│   │   ├── Article.js                  # Article schema with summaries, quiz MCQs, categories, and examMetrics
│   │   ├── QuizAttempt.js              # Quiz submission history, score, and completion time schema
│   │   ├── RevisionQueue.js            # Spaced-repetition schedule schema per user and article
│   │   └── User.js                     # User auth, examPreference, XP, streaks, badges, and bookmarks
│   ├── routes/
│   │   ├── admin.js                    # Admin metrics and manual pipeline execution routes
│   │   ├── ai.js                       # On-demand AI article explanation and study tool endpoints
│   │   ├── articles.js                 # Article feed, strict search, exam/date filtering, and detail routes
│   │   ├── auth.js                     # Register, login, logout, session check, and Google OAuth routes
│   │   ├── cron.js                     # Authenticated HTTP cron trigger endpoint
│   │   ├── quiz.js                     # Daily quiz compilation and attempt submission routes
│   │   ├── revision.js                 # Spaced-repetition queue fetch, schedule, and completion routes
│   │   ├── test.js                     # Admin diagnostic/test endpoints
│   │   └── user.js                     # Onboarding, exam preferences, bookmarks, and profile routes
│   ├── scripts/
│   │   ├── recalculatePyqScores.js     # Batched MongoDB backfill script for PYQ examMetrics, imp, and prob
│   │   └── seedAdmin.js                # CLI script to seed an admin account
│   ├── services/
│   │   ├── ai.js                       # Multi-tier AI enrichment (Groq -> Mistral -> Gemini) with PYQ fallback
│   │   └── scraper.js                  # RSS feed collector, body extractor, deduplicator, and digest mailer
│   ├── .env.example                    # Sample backend environment configuration
│   ├── package.json                    # Backend dependencies and npm scripts
│   └── server.js                       # Express app entrypoint, middleware, routes, and DB startup
├── frontend/
│   ├── public/                         # Static public assets
│   ├── src/
│   │   ├── assets/                     # Bundled static image and SVG assets
│   │   ├── components/
│   │   │   ├── AIDrawer.jsx            # Slide-over AI study assistant drawer for article actions
│   │   │   ├── AppLayout.jsx           # Responsive 3-column desktop / mobile shell layout
│   │   │   ├── BottomNav.jsx           # Sticky mobile/tablet bottom navigation bar
│   │   │   ├── DesktopSidebar.jsx      # Desktop left navigation sidebar with exam preference and logout
│   │   │   ├── NewsCard.jsx            # Editorial 2-column article card with exam-aware IMP/PROB badges
│   │   │   ├── RightPanel.jsx          # Wide-desktop panel showing streak, XP, and revisions due today
│   │   │   ├── TopBar.jsx              # Sticky header with streak, XP, daily goal gauge, and profile link
│   │   │   └── WatchDemoModal.jsx      # Interactive 3-step product walkthrough modal
│   │   ├── context/
│   │   │   └── AuthContext.jsx         # React auth context managing session state, login, and signOut
│   │   ├── pages/
│   │   │   ├── AdminPage.jsx           # Admin dashboard for metrics, failed logs, and manual scrape runs
│   │   │   ├── ArticlePage.jsx         # Full article reader with summary modes, font controls, quiz, and AI
│   │   │   ├── DashboardPage.jsx       # Main feed with exam switcher, IST date filters, and debounced search
│   │   │   ├── LandingPage.jsx         # Public marketing landing page and feature overview
│   │   │   ├── LoginPage.jsx           # Local email/password and Google OAuth sign-in/sign-up page
│   │   │   ├── OnboardingPage.jsx      # 3-step onboarding flow (exam, prep level, daily study goal)
│   │   │   ├── ProfilePage.jsx         # User profile, stats, badges, bookmarks tab, and quiz history tab
│   │   │   ├── QuizPage.jsx            # Gamified MCQ quiz player with audio feedback, confetti, and XP claim
│   │   │   ├── RevisionPage.jsx        # Spaced-repetition queue across daily, weekly, and monthly tabs
│   │   │   └── SearchPage.jsx          # Advanced search page with exam, date, publisher, topic, and pagination
│   │   ├── store/
│   │   │   └── appStore.js             # Persisted Zustand store and exam normalization helpers
│   │   ├── App.css                     # Cleaned placeholder stylesheet (tokens live in index.css)
│   │   ├── App.jsx                     # React Router route configuration
│   │   ├── index.css                   # Tailwind v4 theme tokens and editorial dark styles
│   │   └── main.jsx                    # React root mount with BrowserRouter and AuthProvider
│   ├── index.html                      # HTML entry loading Lora and Inter Google Fonts
│   ├── package.json                    # Frontend dependencies and Vite scripts
│   └── vite.config.js                  # Vite React/Tailwind config and /api proxy to port 5000
└── README.md                           # Consolidated project documentation
```

---

## Database Models & API Routes

### Core Mongoose Models (`backend/models/`)
- **`User`**: `name`, `email`, `password`, `googleId`, `authProviders`, `image`, `examPreference` (`UPSC | BANKING | SSC`), `prepLevel`, `dailyGoal`, `currentStreak`, `lastActiveDate`, `xp`, `badges`, `bookmarks` (`ObjectId[]` ref `Article`).
- **`Article`**: `title`, `source`, `sourceUrl`, `link`, `date`, `dateString`, `publishedDate`, `imageUrl`, `content`, `importanceScore`, `examProbabilityScore`, `imp`, `prob`, `examMetrics` (`{ UPSC: { imp, prob, pyqTopic }, Banking: { imp, prob, pyqTopic }, "SSC CGL": { imp, prob, pyqTopic } }`), `categories` (`['upsc', 'banking', 'ssc_cgl']`), `exams`, `bulletPoints`, `wordSummary`, `deepDive`, `summaries`, `summary15s`, `summary100w`, `summaryDeepDive`, `insights`, `quiz`, `mcqs`, `tags`, `revisionNotes`.
- **`QuizAttempt`**: Tracks quiz submissions, scores, total questions, completion duration, and attempt dates per user.
- **`RevisionQueue`**: Tracks spaced-repetition review items (`daily`, `weekly`, `monthly`), scheduled dates, and completion status per user and article.

### API Endpoints (`/api/*`)
- **Auth (`/api/auth`)**:
  - `POST /api/auth/register` — Register a local account
  - `POST /api/auth/login` — Sign in with email and password
  - `POST /api/auth/logout` — Destroy session and log out
  - `GET /api/auth/me` — Fetch current authenticated session user
  - `GET /api/auth/google` — Initiate Google OAuth 2.0 flow
  - `GET /api/auth/google/callback` — Google OAuth callback handler
- **Articles (`/api/articles`)**:
  - `GET /api/articles` — Query briefings with `exam`/`category`, `date`, `search`, `source`, `topic`, `page`, and `limit`
  - `GET /api/articles/:id` — Fetch full article details and embedded quiz
- **User (`/api/user`)**:
  - `POST /api/user/onboard` — Save initial exam preference, prep level, and daily goal
  - `PUT /api/user/preference` — Update active exam preference
  - `POST /api/user/bookmark` — Toggle article bookmark
  - `GET /api/user/profile` — Fetch profile, populated bookmarks, quiz history, and revision stats
- **Quiz (`/api/quiz`)**:
  - `GET /api/quiz/questions` — Fetch exam-filtered MCQ questions
  - `POST /api/quiz/attempt` — Submit quiz score and award XP, streaks, and badges
- **Revision (`/api/revision`)**:
  - `GET /api/revision` — Fetch `daily`, `weekly`, and `monthly` revision queues
  - `POST /api/revision/schedule` — Schedule an article for spaced repetition
  - `POST /api/revision/complete` — Mark a revision item complete and award XP
- **AI (`/api/ai`)**:
  - `POST /api/ai/explain` — Generate targeted study outputs (`explain_simply`, `explain_teacher`, `generate_mcqs`, `create_flashcards`, `create_revision_notes`, `translate`, `memory_tricks`)
- **Admin & Cron (`/api/admin`, `/api/cron`)**:
  - `GET /api/admin/metrics` — Fetch system metrics and failed article logs
  - `POST /api/admin/scrape-now` — Manually trigger the daily RSS/AI pipeline
  - `POST /api/cron/*` — Scheduled/token-authenticated pipeline execution

---

## Environment Variables & Local Setup

### 1. Prerequisites
- **Node.js 18+** and **npm**
- **MongoDB** (local service on `mongodb://localhost:27017` or MongoDB Atlas connection string)
- Optional: Google OAuth 2.0 credentials (set Authorized Redirect URI to `http://localhost:5000/api/auth/google/callback`) and AI provider keys

### 2. Configure `backend/.env`
Create `backend/.env`:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/newsbrief
SESSION_SECRET=your_secure_session_secret
CLIENT_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GEMINI_API_KEY=your_gemini_api_key
MISTRAL_API_KEY=your_mistral_api_key
GROQ_API_KEY=your_groq_api_key
RESEND_API_KEY=your_resend_api_key
ADMIN_EMAIL=admin@example.com
CRON_SECRET=your_cron_secret
```

### 3. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 4. Backfill PYQ Scores & Seed Admin (Optional)

```bash
# Compute deterministic PYQ examMetrics, imp, and prob for all existing articles
node backend/scripts/recalculatePyqScores.js

# Seed the initial admin account
cd backend
npm run seed-admin
```

### 5. Run Locally (Two Terminals)

```bash
# Terminal 1: Start Backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2: Start Frontend (http://localhost:5173)
cd frontend
npm run dev
```

Vite proxies `/api/*` requests from `http://localhost:5173` to `http://localhost:5000` automatically.

### 6. Production Build

```bash
cd frontend
npm run build

cd ../backend
npm start
```
