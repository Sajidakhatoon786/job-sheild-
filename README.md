# JobShield AI — AI-Powered Fake Job & Recruitment Scam Detection

JobShield AI is a full-stack cybersecurity web application that helps job seekers detect fake job offers, phishing emails, and fraudulent recruitment outreach using the Google Gemini API and persistent SQLite scan history.

## Features

- **Landing Page**: Overview of the platform, workflow, contextual detection capabilities, and safety spotlight.
- **AI Job Scanner**: Paste suspicious job descriptions, emails, or chat messages; validate inputs; load clearly labeled example test messages; and receive structured AI analysis.
- **Detailed Threat Assessment**:
  - 0–100 calibrated risk score with visual progress meter
  - Risk category (`Low Risk`, `Medium Risk`, `High Risk`)
  - Detailed AI explanation of *why* the message is risky or benign
  - Verification & uncertainty notice explaining what text alone cannot prove
  - Detected red flags, suspicious keywords, and safety recommendations
  - Copy plain-text report & Download formatted PDF report
- **Security Dashboard**: Total scanned messages, high-risk vs. low-risk metrics, average score, risk distribution breakdown, and recent activity.
- **SQLite Scan History**: Persistent storage with search, risk category filters, full report inspection modal, and delete actions.
- **Safety Guide**: Five practical fraud-prevention pillars and an interactive pre-reply verification checklist.

## Project Structure

- `server.ts` — Express server serving `/api/*` endpoints and Vite/static frontend on port `3000`
- `server/gemini.ts` — Server-side `@google/genai` integration using structured JSON schema
- `server/db.ts` — SQLite storage layer (`node:sqlite`, stored in `data/jobshield.db`)
- `src/` — React + TypeScript + Tailwind CSS frontend components and utilities
- `.env.example` — Template for required environment variables

## 1. How to Install Dependencies

Requires **Node.js 22.14+** (for built-in `node:sqlite` support).

```bash
npm install
```

## 2. How to Generate a Google Gemini API Key

1. Open [Google AI Studio](https://aistudio.google.com/).
2. Sign in with your Google account.
3. Select **Get API key** → **Create API key**.
4. Copy the generated key (keep it private—never place it in React frontend files).

## 3. Where to Paste the API Key

- **In AI Studio**: Open **Settings > Secrets** and add `GEMINI_API_KEY`.
- **Running locally**: Copy `.env.example` to `.env` in the project root and paste your key:

```env
GEMINI_API_KEY="YOUR_ACTUAL_GEMINI_API_KEY"
PORT=3000
```

`.env` is listed in `.gitignore` so your secret key is never committed to Git.

## 4. How to Start the Application

Start the Express backend + Vite React frontend together on port `3000`:

```bash
npm run dev
```

For production builds:

```bash
npm run build
NODE_ENV=production npm start
```

## 5. Backend API Endpoints

- `GET /api/health` — Returns server status and whether `GEMINI_API_KEY` is configured.
- `POST /api/analyze` — Validates input (`20–12,000` chars, `32kb` payload limit), analyzes via Gemini, saves to SQLite, and returns `{ scan }`.
- `GET /api/history` — Returns saved scans and dashboard statistics (`?category=&search=`).
- `DELETE /api/history/:id` — Deletes a scan record by ID from SQLite.

## 6. How to Test the Complete Application

1. Open the app at `http://localhost:3000`.
2. Click **Scan a Job Offer** to open the **Scanner** view.
3. Click one of the **Example Prompts (For Testing & Demonstration)** (e.g., *Example: Advance-Fee Job Offer* or *Example: Legitimate Remote Role*) or paste your own message.
4. Click **Scan Job Offer** and review the Risk Score, Category, Red Flags, Keywords, Explanation, and Recommendations.
5. Click **Copy Report** or **Download PDF** to verify exports.
6. Open **Dashboard** and **History** to confirm the scan persisted in SQLite, test category filters/search, open the detail modal, and test deleting a record.
