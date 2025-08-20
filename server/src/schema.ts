import { z } from 'zod';

// Ebook schema
export const ebookSchema = z.object({
  id: z.number(),
  title: z.string(),
  author: z.string(),
  file_path: z.string(), // Path to the EPUB file
  cover_image_url: z.string().nullable(),
  total_pages: z.number().int(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Ebook = z.infer<typeof ebookSchema>;

// Ebook page schema
export const ebookPageSchema = z.object({
  id: z.number(),
  ebook_id: z.number(),
  page_number: z.number().int(),
  content: z.string(), // The text content of the page
  word_count: z.number().int(),
  created_at: z.coerce.date()
});

export type EbookPage = z.infer<typeof ebookPageSchema>;

// AI illustration schema
export const aiIllustrationSchema = z.object({
  id: z.number(),
  page_id: z.number(),
  image_url: z.string(),
  prompt_used: z.string(), // The AI prompt that generated this illustration
  generation_status: z.enum(['pending', 'generating', 'completed', 'failed']),
  created_at: z.coerce.date(),
  completed_at: z.coerce.date().nullable()
});

export type AiIllustration = z.infer<typeof aiIllustrationSchema>;

// Input schemas for creating ebooks
export const uploadEbookInputSchema = z.object({
  title: z.string(),
  author: z.string(),
  file_path: z.string(),
  cover_image_url: z.string().nullable().optional()
});

export type UploadEbookInput = z.infer<typeof uploadEbookInputSchema>;

// Input schema for creating pages
export const createPageInputSchema = z.object({
  ebook_id: z.number(),
  page_number: z.number().int().positive(),
  content: z.string(),
  word_count: z.number().int().nonnegative()
});

export type CreatePageInput = z.infer<typeof createPageInputSchema>;

// Input schema for requesting AI illustration generation
export const generateIllustrationInputSchema = z.object({
  page_id: z.number(),
  custom_prompt: z.string().optional() // Optional custom prompt, otherwise auto-generated from page content
});

export type GenerateIllustrationInput = z.infer<typeof generateIllustrationInputSchema>;

// Schema for getting ebook with pages and illustrations
export const ebookWithContentSchema = z.object({
  id: z.number(),
  title: z.string(),
  author: z.string(),
  file_path: z.string(),
  cover_image_url: z.string().nullable(),
  total_pages: z.number().int(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  pages: z.array(z.object({
    id: z.number(),
    page_number: z.number().int(),
    content: z.string(),
    word_count: z.number().int(),
    created_at: z.coerce.date(),
    illustration: z.object({
      id: z.number(),
      image_url: z.string(),
      prompt_used: z.string(),
      generation_status: z.enum(['pending', 'generating', 'completed', 'failed']),
      created_at: z.coerce.date(),
      completed_at: z.coerce.date().nullable()
    }).nullable()
  }))
});

export type EbookWithContent = z.infer<typeof ebookWithContentSchema>;

// Input schema for getting specific page with illustration
export const getPageInputSchema = z.object({
  ebook_id: z.number(),
  page_number: z.number().int().positive()
});

export type GetPageInput = z.infer<typeof getPageInputSchema>;

// Response schema for page with illustration
export const pageWithIllustrationSchema = z.object({
  id: z.number(),
  ebook_id: z.number(),
  page_number: z.number().int(),
  content: z.string(),
  word_count: z.number().int(),
  created_at: z.coerce.date(),
  illustration: z.object({
    id: z.number(),
    image_url: z.string(),
    prompt_used: z.string(),
    generation_status: z.enum(['pending', 'generating', 'completed', 'failed']),
    created_at: z.coerce.date(),
    completed_at: z.coerce.date().nullable()
  }).nullable()
});

export type PageWithIllustration = z.infer<typeof pageWithIllustrationSchema>;