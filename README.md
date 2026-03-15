# AI Invoice Auditor

Simple Next.js app that lets you upload a PDF invoice, extracts text (using `pdf-parse` with OCR fallback via OpenAI), and shows key fields on a minimal dashboard.

## Fields extracted
- Vendor
- Invoice Number
- Invoice Date
- Total Amount

## Local setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local`:
   ```bash
   OPENAI_API_KEY=your_openai_api_key
   ```
3. Start dev server:
   ```bash
   npm run dev
   ```
4. Open http://localhost:3000

## Deploy to Vercel
- Import this repo into Vercel
- Add `OPENAI_API_KEY` in Project Settings → Environment Variables
- Deploy

