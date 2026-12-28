import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { and, count, desc, eq, gte, sql } from "drizzle-orm";
import { adminProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { activityEvents, feedback, interviews, resumes, users } from "../../drizzle/schema";

export const adminRouter = router({
  overview: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

    const now = Date.now();
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const [userCount, resumeCount, interviewCount, feedbackCount, completedProfiles, activeUsers7d, activeUsers30d] = await Promise.all([
      db.select({ value: count() }).from(users),
      db.select({ value: count() }).from(resumes),
      db.select({ value: count() }).from(interviews),
      db.select({ value: count() }).from(feedback),
      db.select({ value: count() }).from(users).where(eq(users.profileCompleted, true)),
      db.select({ value: sql<number>`count(distinct ${activityEvents.userId})` }).from(activityEvents).where(gte(activityEvents.createdAt, sevenDaysAgo)),
      db.select({ value: sql<number>`count(distinct ${activityEvents.userId})` }).from(activityEvents).where(gte(activityEvents.createdAt, thirtyDaysAgo)),
    ]);

    const [featureUsage, recentActivity] = await Promise.all([
      db
        .select({ eventType: activityEvents.eventType, count: count(activityEvents.id) })
        .from(activityEvents)
        .where(gte(activityEvents.createdAt, thirtyDaysAgo))
        .groupBy(activityEvents.eventType)
        .orderBy(desc(count(activityEvents.id))),
      db
        .select({
          id: activityEvents.id,
          eventType: activityEvents.eventType,
          metadata: activityEvents.metadata,
          createdAt: activityEvents.createdAt,
          userName: users.name,
          userEmail: users.email,
        })
        .from(activityEvents)
        .leftJoin(users, eq(activityEvents.userId, users.id))
        .orderBy(desc(activityEvents.createdAt))
        .limit(20),
    ]);

    const totalUsers = Number(userCount[0]?.value ?? 0);

    return {
      users: totalUsers,
      resumes: Number(resumeCount[0]?.value ?? 0),
      interviews: Number(interviewCount[0]?.value ?? 0),
      feedback: Number(feedbackCount[0]?.value ?? 0),
      onboardingCompletionRate: totalUsers ? Math.round((Number(completedProfiles[0]?.value ?? 0) / totalUsers) * 100) : 0,
      activeUsers7d: Number(activeUsers7d[0]?.value ?? 0),
      activeUsers30d: Number(activeUsers30d[0]?.value ?? 0),
      featureUsage: featureUsage.map((item) => ({ eventType: item.eventType, count: Number(item.count) })),
      recentActivity,
    };
  }),

  listFeedback: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

    const rows = await db
      .select({
        id: feedback.id,
        type: feedback.type,
        message: feedback.message,
        rating: feedback.rating,
        email: feedback.email,
        createdAt: feedback.createdAt,
        userName: users.name,
      })
      .from(feedback)
      .leftJoin(users, eq(feedback.userId, users.id))
      .orderBy(desc(feedback.createdAt))
      .limit(100);

    return rows;
  }),

  deleteFeedback: adminProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      await db.delete(feedback).where(eq(feedback.id, input.id));
      return { success: true };
    }),

  listUsers: adminProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

    return db
      .select({ id: users.id, name: users.name, email: users.email, role: users.role, profileCompleted: users.profileCompleted, createdAt: users.createdAt, lastSignedIn: users.lastSignedIn })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(100);
  }),

  updateUserRole: adminProcedure
    .input(z.object({ userId: z.number().int().positive(), role: z.enum(["user", "admin"]) }))
    .mutation(async ({ input, ctx }) => {
      if (input.userId === ctx.user.id && input.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "You cannot remove your own admin access." });
      }

      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      await db.update(users).set({ role: input.role }).where(and(eq(users.id, input.userId)));
      return { success: true };
    }),
});
