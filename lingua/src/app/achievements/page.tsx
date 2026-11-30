"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface AchievementItem {
  code: string;
  name: string;
  description: string;
  icon: string;
  xp: number;
  unlocked: boolean;
}

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [unlockedCount, setUnlockedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/achievements", { cache: "no-store" });
        const data = await res.json();
        setAchievements(data.achievements ?? []);
        setUnlockedCount(data.unlockedCount ?? 0);
        setTotalCount(data.totalCount ?? 0);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-gray-400">
        加载中…
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold">成就徽章</h1>
        <p className="mt-2 text-gray-500">
          已解锁 {unlockedCount} / {totalCount} 个成就，坚持学习解锁更多
        </p>
        <div className="mx-auto mt-4 h-3 max-w-md overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all"
            style={{
              width: `${totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0}%`,
            }}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {achievements.map((a, i) => (
          <div
            key={a.code}
            className={`game-card animate-fade-up p-5 text-center ${
              a.unlocked ? "" : "opacity-60 grayscale"
            }`}
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div
              className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full text-4xl ${
                a.unlocked ? "bg-gradient-to-br from-amber-100 to-orange-100" : "bg-gray-100"
              }`}
            >
              {a.unlocked ? a.icon : "🔒"}
            </div>
            <h3 className="font-extrabold">{a.name}</h3>
            <p className="mt-1 min-h-[36px] text-xs text-gray-500">{a.description}</p>
            <span
              className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                a.unlocked ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-400"
              }`}
            >
              {a.unlocked ? `+${a.xp} XP` : "未解锁"}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link
          href="/courses"
          className="btn-gradient inline-block rounded-full px-8 py-3 text-sm font-bold"
        >
          去学习解锁更多成就 →
        </Link>
      </div>
    </div>
  );
}
