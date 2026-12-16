import { db } from '@/db';
import { videos } from '@/db/schema';
import { createTRPCRouter, protectedProcedure, publicProcedure } from '@/trpc/init';
import { z } from 'zod';
import { desc, eq } from 'drizzle-orm';

export const videosRouter = createTRPCRouter({
  getMany: publicProcedure
    .input(
      z.object({
        categoryId: z.string().optional(),
        limit: z.number().min(1).max(100).default(20),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ input }) => {
      const { categoryId, limit, offset } = input;

      const whereConditions = categoryId
        ? eq(videos.categoryId, categoryId)
        : undefined;

      const data = await db.select().from(videos)
        .where(whereConditions)
        .orderBy(desc(videos.createdAt))
        .limit(limit)
        .offset(offset);

      const totalResult = await db.select().from(videos)
        .where(whereConditions);

      const total = totalResult.length;

      return {
        videos: data,
        total,
        hasMore: offset + limit < total,
      };
    }),

  create: protectedProcedure.mutation(async ({ ctx }) => {
    const { id: userId } = ctx.user;
    const [video] = await db
      .insert(videos)
      .values({
        userId,
        title: 'Untitled',
        description: '',
      })
      .returning();
    return {
      video: video,
    };
  }),
});
