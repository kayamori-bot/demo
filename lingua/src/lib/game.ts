import {
  getAllAchievements,
  getCompletedCount,
  getLanguageCount,
  getUserById,
  getUserPostCount,
  saveProgress,
  unlockAchievement,
  updateStreak,
} from "./db";

export interface NewAchievement {
  code: string;
  name: string;
  description: string;
  icon: string;
  xp: number;
}

export function computeLevel(xp: number) {
  const level = Math.floor(xp / 100) + 1;
  const currentXp = xp % 100;
  const nextXp = 100;
  const titles = [
    "语言新手",
    "初学者",
    "学习者",
    "探索者",
    "进阶者",
    "达人",
    "大师",
    "传奇",
  ];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  return { level, title, currentXp, nextXp };
}

/**
 * 根据用户当前状态检查并解锁满足条件的成就，
 * 返回本次新解锁的成就列表。
 */
export async function checkAndUnlockAchievements(
  userId: number
): Promise<NewAchievement[]> {
  const user = await getUserById(userId);
  if (!user) return [];

  const completed = await getCompletedCount(userId);
  const languageCount = await getLanguageCount(userId);
  const postCount = await getUserPostCount(userId);

  const conditions: Array<{ code: string; ok: boolean }> = [
    { code: "first_lesson", ok: completed >= 1 },
    { code: "lessons_5", ok: completed >= 5 },
    { code: "lessons_10", ok: completed >= 10 },
    { code: "xp_500", ok: user.xp >= 500 },
    { code: "streak_3", ok: user.streak >= 3 },
    { code: "streak_7", ok: user.streak >= 7 },
    { code: "first_post", ok: postCount >= 1 },
    { code: "polyglot", ok: languageCount >= 2 },
  ];

  const newly: Array<{ code: string; xp: number }> = [];
  for (const c of conditions) {
    if (!c.ok) continue;
    const result = await unlockAchievement(userId, c.code);
    if (result.unlocked) newly.push({ code: c.code, xp: result.xp });
  }

  const all = await getAllAchievements();
  return newly.map((n) => {
    const meta = all.find((a) => a.code === n.code);
    return {
      code: n.code,
      name: meta?.name ?? n.code,
      description: meta?.description ?? "",
      icon: meta?.icon ?? "🏅",
      xp: n.xp,
    };
  });
}

function todayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * 记录一次学习（完成/练习一节课），更新连续学习天数并检查成就。
 */
export async function recordStudy(
  userId: number,
  lessonId: string,
  score: number
): Promise<{ xpEarned: number; completed: boolean; newAchievements: NewAchievement[] }> {
  const user = await getUserById(userId);
  const progress = await saveProgress(userId, lessonId, score);

  const today = todayKey(new Date());
  let newStreak = 1;
  if (user && user.last_study_date) {
    const last = user.last_study_date.slice(0, 10);
    if (last === today) {
      newStreak = user.streak;
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      if (last === todayKey(yesterday)) {
        newStreak = user.streak + 1;
      } else {
        newStreak = 1;
      }
    }
  }
  await updateStreak(userId, newStreak, today);

  const newAchievements = await checkAndUnlockAchievements(userId);
  return {
    xpEarned: progress.xpEarned,
    completed: progress.completed,
    newAchievements,
  };
}
