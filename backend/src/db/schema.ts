import { pgTable, uuid, text, timestamp, varchar } from 'drizzle-orm/pg-core';

export const tasks = pgTable('tasks', {
  id: uuid('id').primaryKey().defaultRandom(),
  url: text('url').notNull(),
  question: text('question').notNull(),
  scrapedContent: text('scraped_content'),
  aiAnswer: text('ai_answer'),
  status: varchar('status', { length: 20 }).notNull().default('pending'), // pending, processing, completed, failed
  error: text('error'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
