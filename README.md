# AI Website Scraper & Q&A App

A premium, full-stack application that scrapes websites and answers user questions using AI.

## ✨ Features
- **Smart Scraping**: Uses **Playwright** to extract content from any URL.
- **AI Processing**: Powered by **Google Gemini 1.5/2.0** via the Generative AI SDK.
- **Background Jobs**: Uses **BullMQ** and **Redis** to handle scraping asynchronously.
- **Modern UI**: Built with **Next.js**, **Vanilla CSS**, and the **Outfit** font for a premium light-themed experience.
- **Persistence**: Data is stored in **PostgreSQL** using **Drizzle ORM**.

## 🛠️ Tech Stack
- **Frontend**: Next.js 16+, TypeScript, Vanilla CSS
- **Backend**: Node.js, Express, TypeScript, BullMQ
- **Scraper**: Playwright (Chromium)
- **AI**: Google Generative AI (Gemini)
- **Database**: PostgreSQL (Drizzle ORM)
- **Cache/Queue**: Redis

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v20 or higher
- **Docker**: For running PostgreSQL and Redis
- **Gemini API Key**: Get one from [Google AI Studio](https://aistudio.google.com/)

### 2. Infrastructure Setup
Spin up the database and message queue:
```bash
docker-compose up -d
```
*Note: This will start Postgres on port **5433** and Redis on port **6380** to avoid local conflicts.*

### 3. Backend Setup
1. Enter the backend directory: `cd backend`
2. Install dependencies: `npm install`
3. Configure `.env`:
   ```env
   DATABASE_URL=postgres://user:password@localhost:5433/scraper_db
   REDIS_URL=redis://localhost:6380
   PORT=4000
   GEMINI_API_KEY=your_actual_key_here
   GEMINI_MODEL=gemini-flash-latest
   ```
4. Push the database schema: `npm run db:push`
5. Start development server: `npm run dev`

### 4. Frontend Setup
1. Enter the frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start development server: `npm run dev`

## 📖 Usage
1. Open [http://localhost:3000](http://localhost:3000).
2. Enter a website URL (e.g., `https://google.com`).
3. Ask a question (e.g., `How does this company make money?`).
4. Click **Analyze Website** and watch the task status change from **Pending** -> **Processing** -> **Completed**.

## 🔧 Troubleshooting
- **429 Quota Error**: If you see quota errors for `gemini-2.0-flash`, ensure `GEMINI_MODEL` is set to `gemini-flash-latest` in your `.env`.
- **404 Model Not Found**: If a model isn't found, you can run `npx tsx src/diagnose-ai.ts` in the backend folder to see which models your API key has access to.
