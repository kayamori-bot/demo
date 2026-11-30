"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import type { LessonMeta, ProgressRecord, User } from "@/lib/types";

interface ProgressData {
  user: User | null;
  progress: ProgressRecord[];
  level: { level: number; title: string; currentXp: number; nextXp: number };
  stats: { completed: number; total: number; xp: number; streak: number };
  recommendations: LessonMeta[];
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/progress", { cache: "no-store" });
        setData(await res.json());
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-gray-400">
        加载中…
      </div>
    );
  }

  if (!data?.user) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
        <div className="text-5xl">🔐</div>
        <h1 className="mt-4 text-2xl font-extrabold">请先登录</h1>
        <p className="mt-2 text-gray-500">登录后即可查看你的学习进度与成就</p>
        <Link href="/login" className="btn-gradient mt-6 rounded-full px-8 py-3 text-sm font-bold">
          登录 / 注册
        </Link>
      </div>
    );
  }

  const { user: u, level, stats, recommendations } = data;
  const progressPct = Math.min(100, Math.round((level.currentXp / level.nextXp) * 100));

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      {/* 用户卡片 */}
      <div className="game-card overflow-hidden">
        <div className="bg-gradient-to-r from-violet-500 to-pink-500 p-6 text-white">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-4xl">
              {u.avatar}
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-2xl font-extrabold">{u.username}</h1>
              <p className="text-sm text-white/80">Lv.{level.level} · {level.title}</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-full bg-white/20 px-4 py-2 text-sm font-bold transition-colors hover:bg-white/30"
            >
              退出
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-2 flex items-center justify-between text-sm font-semibold">
            <span className="text-gray-500">经验值 {u.xp}</span>
            <span className="text-violet-600">
              {level.currentXp} / {level.nextXp} 升级
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="progress-stripes h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-violet-50 p-4">
              <div className="text-2xl font-extrabold text-violet-600">{stats.completed}</div>
              <div className="mt-1 text-xs font-semibold text-gray-500">已完成课程</div>
            </div>
            <div className="rounded-2xl bg-amber-50 p-4">
              <div className="text-2xl font-extrabold text-amber-600">{stats.streak}</div>
              <div className="mt-1 text-xs font-semibold text-gray-500">连续学习(天)</div>
            </div>
            <div className="rounded-2xl bg-green-50 p-4">
              <div className="text-2xl font-extrabold text-green-600">{stats.xp}</div>
              <div className="mt-1 text-xs font-semibold text-gray-500">总经验值</div>
            </div>
          </div>
        </div>
      </div>

      {/* 推荐课程 */}
      <h2 className="mb-4 mt-10 text-xl font-extrabold">为你推荐</h2>
      {recommendations.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {recommendations.map((l) => (
            <Link
              key={l.id}
              href={`/learn/${l.id}`}
              className="game-card group flex items-center gap-3 p-4 transition-transform hover:-translate-y-0.5"
            >
              <span
                className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl"
                style={{ backgroundColor: `${l.color}18` }}
              >
                {l.icon}
              </span>
              <div className="min-w-0">
                <div className="truncate font-bold">{l.title}</div>
                <div className="truncate text-xs text-gray-400">{l.titleCn}</div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="game-card p-6 text-center text-gray-400">
          🎉 你已经完成了所有课程，太厉害了！
        </div>
      )}
    </div>
  );
}
