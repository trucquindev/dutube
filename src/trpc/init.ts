import { db } from '@/db';
import { users } from '@/db/schema';
import { rateLimit } from '@/lib/ratelimit';
import { auth } from '@clerk/nextjs/server';
import { initTRPC, TRPCError } from '@trpc/server';
import { eq } from 'drizzle-orm';
import { cache } from 'react';
import superjson from 'superjson';

export const createTRPCContext = cache(async () => {
  const { userId } = await auth();
  return { clerkUserId: userId };
});

export type TRPCContext = Awaited<ReturnType<typeof createTRPCContext>>;

const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
});

// Base router and procedure helpers
export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;

// Base procedure - accessible to all users (no authentication required)
export const baseProcedure = t.procedure;
export const publicProcedure = t.procedure;

// Protected procedure - requires authentication
export const protectedProcedure = t.procedure.use(async function isAuthed(
  opts
) {
  const { ctx } = opts;
  if (!ctx.clerkUserId) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'You must be logged in to access this resource.',
    });
  }
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.clerkId, ctx.clerkUserId))
    .limit(1);
  if (!user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'User not found.',
    });
  }
  // check user in ctx before applying rate limit
  if (ctx.clerkUserId) {
    try {
      const { success } = await rateLimit.limit(ctx.clerkUserId);
      if (!success) {
        throw new TRPCError({
          code: 'TOO_MANY_REQUESTS',
          message: 'You are sending too many requests. Please try again later.',
        });
      }
    } catch (err) {
      console.warn(
        '⚠️ Rate limit skipped (Upstash fetch failed):',
        (err as Error).message
      );
    }
  }

  return opts.next({
    ctx: {
      ...ctx,
      user,
    },
  });
});
