import { serial, text, pgTable, timestamp, integer, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enum for AI illustration generation status
export const generationStatusEnum = pgEnum('generation_status', ['pending', 'generating', 'completed', 'failed']);

// Ebooks table - stores information about uploaded EPUB files
export const ebooksTable = pgTable('ebooks', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  author: text('author').notNull(),
  file_path: text('file_path').notNull(), // Path to the stored EPUB file
  cover_image_url: text('cover_image_url'), // Nullable - extracted from EPUB or generated
  total_pages: integer('total_pages').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Ebook pages table - stores individual pages extracted from EPUB files
export const ebookPagesTable = pgTable('ebook_pages', {
  id: serial('id').primaryKey(),
  ebook_id: integer('ebook_id').references(() => ebooksTable.id).notNull(),
  page_number: integer('page_number').notNull(), // Sequential page number within the ebook
  content: text('content').notNull(), // The text content of the page
  word_count: integer('word_count').notNull(), // For analytics and AI prompt optimization
  created_at: timestamp('created_at').defaultNow().notNull()
});

// AI illustrations table - stores AI-generated illustrations for each page
export const aiIllustrationsTable = pgTable('ai_illustrations', {
  id: serial('id').primaryKey(),
  page_id: integer('page_id').references(() => ebookPagesTable.id).notNull(),
  image_url: text('image_url').notNull(), // URL to the generated illustration
  prompt_used: text('prompt_used').notNull(), // The AI prompt that generated this illustration
  generation_status: generationStatusEnum('generation_status').notNull().default('pending'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  completed_at: timestamp('completed_at') // When the generation was completed
});

// Relations for proper query building
export const ebooksRelations = relations(ebooksTable, ({ many }) => ({
  pages: many(ebookPagesTable),
}));

export const ebookPagesRelations = relations(ebookPagesTable, ({ one, many }) => ({
  ebook: one(ebooksTable, {
    fields: [ebookPagesTable.ebook_id],
    references: [ebooksTable.id],
  }),
  illustrations: many(aiIllustrationsTable),
}));

export const aiIllustrationsRelations = relations(aiIllustrationsTable, ({ one }) => ({
  page: one(ebookPagesTable, {
    fields: [aiIllustrationsTable.page_id],
    references: [ebookPagesTable.id],
  }),
}));

// TypeScript types for the table schemas
export type Ebook = typeof ebooksTable.$inferSelect;
export type NewEbook = typeof ebooksTable.$inferInsert;

export type EbookPage = typeof ebookPagesTable.$inferSelect;
export type NewEbookPage = typeof ebookPagesTable.$inferInsert;

export type AiIllustration = typeof aiIllustrationsTable.$inferSelect;
export type NewAiIllustration = typeof aiIllustrationsTable.$inferInsert;

// Export all tables and relations for proper query building
export const tables = { 
  ebooks: ebooksTable, 
  ebookPages: ebookPagesTable, 
  aiIllustrations: aiIllustrationsTable 
};

export const tableRelations = {
  ebooksRelations,
  ebookPagesRelations,
  aiIllustrationsRelations
};