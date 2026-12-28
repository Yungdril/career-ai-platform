import { activityEvents, notifications } from "../drizzle/schema";
import { getDb } from "./db";

export type ActivityMetadata = Record<string, unknown>;

export async function recordActivityEvent(
  userId: number,
  eventType: string,
  metadata?: ActivityMetadata,
): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) return false;

    await db.insert(activityEvents).values({
      userId,
      eventType,
      metadata: metadata ? JSON.stringify(metadata) : undefined,
    });
    return true;
  } catch (error) {
    console.warn("[Engagement] Activity event could not be recorded:", error);
    return false;
  }
}

export async function createUserNotification({
  userId,
  title,
  message,
  type = "info",
}: {
  userId: number;
  title: string;
  message: string;
  type?: string;
}): Promise<boolean> {
  try {
    const db = await getDb();
    if (!db) return false;

    await db.insert(notifications).values({
      userId,
      title,
      message,
      type,
    });
    return true;
  } catch (error) {
    console.warn("[Engagement] Notification could not be created:", error);
    return false;
  }
}
