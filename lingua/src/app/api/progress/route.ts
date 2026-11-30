import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import {
  getAllLessons,
  getCompletedCount,
  getProgress,
  getUserById,
} from "@/lib/db";
import { computeLevel } from "@/lib/game";
import type { LessonMeta } from "@/lib/types";

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({
      user: null,
      progress: [],
      stats: { completed: 0, total: 0, xp: 0, streak: 0 },
      recommendations: [],
    });
  }

  const user = await getUserById(userId);
  const progress = await getProgress(userId);
  const completedCount = await getCompletedCount(userId);
  const allLessons = await getAllLessons();

  // 个性化推荐：每种语言推荐下一节未完成课程
  const completedSet = new Set(
    progress.filter((p) => p.completed).map((p) => p.lesson_id)
  );
  const byLanguage: Record<string, LessonMeta[]> = {};
  for (const l of allLessons) {
    (byLanguage[l.language] ??= []).push(l);
  }
  const recommendations: LessonMeta[] = [];
  for (const lang of Object.keys(byLanguage)) {
    const next = byLanguage[lang].find((l) => !completedSet.has(l.id));
    if (next) recommendations.push(next);
    if (recommendations.length >= 3) break;
  }

  const level = computeLevel(user?.xp ?? 0);

  return NextResponse.json({
    user,
    progress,
    level,
    stats: {
      completed: completedCount,
      total: allLessons.length,
      xp: user?.xp ?? 0,
      streak: user?.streak ?? 0,
    },
    recommendations,
  });
}
