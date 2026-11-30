"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { LanguageMeta, LevelMeta, LessonMeta } from "@/lib/types";

interface CoursesData {
  languages: LanguageMeta[];
  levels: LevelMeta[];
  lessons: LessonMeta[];
}

export default function CoursesPage() {
  const [data, setData] = useState<CoursesData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/courses", { cache: "no-store" });
        setData(await res.json());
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

  const languages = data?.languages ?? [];
  const lessons = data?.lessons ?? [];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold">选择你的语言</h1>
        <p className="mt-2 text-gray-500">三种语言，从入门到中级，任你探索</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {languages.map((l, i) => {
          const count = lessons.filter((x) => x.language === l.code).length;
          return (
            <Link
              key={l.code}
              href={`/courses/${l.code}`}
              className="game-card group animate-fade-up overflow-hidden p-6 transition-transform hover:-translate-y-1"
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <div
                className={`mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${l.gradient} text-4xl shadow-lg`}
              >
                {l.flag}
              </div>
              <h2 className="text-xl font-extrabold">
                {l.nameCn}
                <span className="ml-2 text-sm font-semibold text-gray-400">{l.name}</span>
              </h2>
              <p className="mt-2 text-sm text-gray-500">{count} 节课程 · 3 个等级</p>
              <div className="mt-4 flex items-center gap-1 text-sm font-bold text-violet-600">
                查看课程
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
