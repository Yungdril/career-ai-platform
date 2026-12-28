import { z } from "zod";
import { desc, eq } from "drizzle-orm";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { activityEvents } from "../../drizzle/schema";
import { recordActivityEvent } from "../engagement";

const eventTypeSchema = z.enum([
  "dashboard_viewed",
  "resume_analyzed",
  "resume_rewritten",
  "interview_started",
  "interview_completed",
  "linkedin_analyzed",
  "onboarding_completed",
  "feedback_submitted",
]);

export const activityRouter = router({
  record: protectedProcedure
    .input(
      z.object({
        eventType: eventTypeSchema,
        metadata: z.record(z.string(), z.unknown()).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const recorded = await recordActivityEvent(ctx.user.id, input.eventType, input.metadata);
      if (!recorded) throw new Error("Activity event could not be recorded");
      return { success: true };
    }),

  recent: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(50).default(10) }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      return db
        .select()
        .from(activityEvents)
        .where(eq(activityEvents.userId, ctx.user.id))
        .orderBy(desc(activityEvents.createdAt))
        .limit(input?.limit ?? 10);
    }),
});
