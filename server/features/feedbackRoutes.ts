import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { feedback } from "../../drizzle/schema";
import { notifyOwner } from "../_core/notification";
import { recordActivityEvent } from "../engagement";

export const feedbackRouter = router({
  submit: protectedProcedure
    .input(
      z.object({
        type: z.enum(["general", "resume", "interview", "linkedin", "bug"]),
        message: z.string().trim().min(10, "Please share at least 10 characters.").max(5000),
        rating: z.number().int().min(1).max(5).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      await db.insert(feedback).values({
        userId: ctx.user.id,
        type: input.type,
        message: input.message,
        rating: input.rating,
        email: ctx.user.email,
      });

      await recordActivityEvent(ctx.user.id, "feedback_submitted", {
        type: input.type,
        rating: input.rating,
      });

      void notifyOwner({
        title: `New Hirix ${input.type} feedback`,
        content: `${ctx.user.name || ctx.user.email || "A user"} submitted feedback${input.rating ? ` (${input.rating}/5)` : ""}:\n\n${input.message}`,
      }).catch((error) => console.warn("[Feedback] Owner notification failed:", error));

      return { success: true, message: "Thanks for helping improve Hirix." };
    }),
});
