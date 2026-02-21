# Resume Guru

Get an ATS-optimized resume and cover letter tailored to any job. Paste or upload your resume, add a job URL or description, and download your new resume and cover letter in DOCX or PDF.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```
   This installs both root and `client` dependencies.

2. **OpenAI API key**
   - Copy `.env.example` to `.env`
   - Add your key: `OPENAI_API_KEY=sk-...`
   - Get a key at [OpenAI API keys](https://platform.openai.com/api-keys)

3. **Run the app**
   - Development (client + server): `npm run dev`
   - Client only: `cd client && npm run dev` (proxies API to `http://localhost:3001`)
   - Server only: `npm run dev:server` (port 3001)

4. Open [http://localhost:5173](http://localhost:5173) in your browser.

## How it works

- **Resume**: Paste formatted text or upload a PDF, DOC, or DOCX file.
- **Job**: Paste the job description or a public job posting URL.
- The app uses your guidance (flaw-check, impact rewrite, ATS keywords, hook, experience upgrade, format, tailoring, cover letter) to generate an improved resume and a short cover letter.
- Download the resume and cover letter as **DOCX** or **PDF**.

## Tech

- **Frontend**: React (Vite)
- **Backend**: Node.js, Express
- **AI**: OpenAI API (GPT-4o-mini)
- **Documents**: `docx` (Word), `pdf-lib` (PDF), `mammoth` (DOC/DOCX parsing), `pdf-parse` (PDF parsing)

## Production

- Build client: `npm run build`
- Set `NODE_ENV=production` and run `npm start`. The server serves the built client and the API.
