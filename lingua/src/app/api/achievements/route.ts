import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { getAllAchievements, getUserAchievements } from "@/lib/db";

export async function GET() {
  const userId = await getSessionUserId();
  const all = await getAllAchievements();
  const unlocked = userId
    ? new Set((await getUserAchievements(userId)).map((a) => a.code))
    : new Set<string>();

  const achievements = all.map((a) => ({
    ...a,
    unlocked: unlocked.has(a.code),
  }));

  return NextResponse.json({
    achievements,
    unlockedCount: unlocked.size,
    totalCount: all.length,
  });
}
