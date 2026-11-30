import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import {
  getAllLessons,
  getCompletedCount,
  getProgress,
  getUserAchievements,
  getAllAchievements,
} from "@/lib/db";
import { computeLevel } from "@/lib/game";
import { languages } from "@/lib/data";
import type { LessonMeta } from "@/lib/types";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const progress = await getProgress(user.id);
  const completedCount = await getCompletedCount(user.id);
  const allLessons = await getAllLessons();
  const level = computeLevel(user.xp);
  const unlockedAchievements = await getUserAchievements(user.id);
  const allAchievements = await getAllAchievements();

  const completedSet = new Set(
    progress.filter((p) => p.completed).map((p) => p.lesson_id)
  );

  // 个性化推荐
  const byLanguage: Record<string, LessonMeta[]> = {};
  for (const l of allLessons) {
    (byLanguage[l.language] ??= []).push(l);
  }
  const recommendations: LessonMeta[] = [];
  for (const lang of Object.keys(byLanguage)) {
    const next = byLanguage[lang].find((l) => !completedSet.has(l.id));
    if (next) recommendations.push(next);
  }

  const xpPct = Math.round((level.currentXp / level.nextXp) * 100);

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      {/* 用户头部 */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-6 -top-6 text-9xl opacity-15">
          {user.avatar}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-4xl backdrop-blur">
            {user.avatar}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold">{user.username}</h1>
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold backdrop-blur">
                Lv.{level.level} {level.title}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-white/80">
              {user.email}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-semibold">经验值 {user.xp}</span>
            <span className="text-white/75">
              距下一级还需 {level.nextXp - level.currentXp}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white/25">
            <div
              className="progress-stripes h-full rounded-full bg-white transition-all"
              style={{ width: `${xpPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 统计 */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { icon: "🔥", label: "连续学习", value: `${user.streak} 天` },
          { icon: "📚", label: "完成课程", value: `${completedCount} 节` },
          { icon: "🏅", label: "解锁成就", value: `${unlockedAchievements.length}/${allAchievements.length}` },
          { icon: "⚡", label: "总经验", value: `${user.xp}` },
        ].map((s) => (
          <div key={s.label} className="game-card px-5 py-4">
            <div className="text-2xl">{s.icon}</div>
            <div className="mt-1 text-xl font-extrabold">{s.value}</div>
            <div className="text-xs text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* 推荐学习 */}
      {recommendations.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-extrabold">🎯 为你推荐</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {recommendations.map((lesson) => {
              const lang = languages.find((l) => l.code === lesson.language);
              return (
                <Link
                  key={lesson.id}
                  href={`/learn/${lesson.id}`}
                  className="group overflow-hidden rounded-3xl bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  <div
                    className={`flex items-center justify-between bg-gradient-to-br ${lang?.gradient ?? "from-violet-500 to-pink-500"} px-5 py-4 text-white`}
                  >
                    <div className="text-3xl">{lesson.icon}</div>
                    <span className="text-xs font-bold opacity-90">
                      {lang?.nameCn} · {lesson.level}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold">{lesson.title}</h3>
                    <p className="mt-0.5 text-sm text-gray-500">
                      {lesson.titleCn}
                    </p>
                    <span className="mt-3 inline-block text-sm font-bold text-violet-600">
                      开始学习 →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 各语言进度 */}
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-extrabold">📊 语言学习进度</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {languages.map((lang) => {
            const langLessons = allLessons.filter(
              (l) => l.language === lang.code
            );
            const done = langLessons.filter((l) => completedSet.has(l.id)).length;
            const pct = Math.round((done / langLessons.length) * 100);
            return (
              <Link
                key={lang.code}
                href={`/courses/${lang.code}`}
                className="game-card p-5 transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{lang.flag}</span>
                    <span className="font-bold">{lang.nameCn}</span>
                  </div>
                  <span className="text-sm font-bold text-violet-600">
                    {done}/{langLessons.length}
                  </span>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="mt-10 flex justify-center">
        <Link
          href="/achievements"
          className="rounded-full border border-gray-200 bg-white px-6 py-3 text-sm font-bold text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
        >
          🏆 查看全部成就
        </Link>
      </div>
    </div>
  );
}
