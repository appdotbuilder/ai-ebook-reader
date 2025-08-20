import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schema types
import { 
  uploadEbookInputSchema,
  createPageInputSchema,
  generateIllustrationInputSchema,
  getPageInputSchema
} from './schema';

// Import handlers
import { uploadEbook } from './handlers/upload_ebook';
import { getEbooks } from './handlers/get_ebooks';
import { getEbookWithContent } from './handlers/get_ebook_with_content';
import { getPageWithIllustration } from './handlers/get_page_with_illustration';
import { createPage } from './handlers/create_page';
import { generateIllustration } from './handlers/generate_illustration';
import { getIllustrationStatus } from './handlers/get_illustration_status';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  // Health check endpoint
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Ebook management routes
  uploadEbook: publicProcedure
    .input(uploadEbookInputSchema)
    .mutation(({ input }) => uploadEbook(input)),

  getEbooks: publicProcedure
    .query(() => getEbooks()),

  getEbookWithContent: publicProcedure
    .input(z.object({ ebookId: z.number() }))
    .query(({ input }) => getEbookWithContent(input.ebookId)),

  // Page management routes
  createPage: publicProcedure
    .input(createPageInputSchema)
    .mutation(({ input }) => createPage(input)),

  getPageWithIllustration: publicProcedure
    .input(getPageInputSchema)
    .query(({ input }) => getPageWithIllustration(input)),

  // AI illustration routes
  generateIllustration: publicProcedure
    .input(generateIllustrationInputSchema)
    .mutation(({ input }) => generateIllustration(input)),

  getIllustrationStatus: publicProcedure
    .input(z.object({ illustrationId: z.number() }))
    .query(({ input }) => getIllustrationStatus(input.illustrationId)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();