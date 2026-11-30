"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { LanguageMeta, LevelMeta, LessonMeta } from "@/lib/types";

interface CoursesData {
  languages: LanguageMeta[];
  levels: LevelMeta[];
  lessons: LessonMeta[];
}

export default function LanguagePage() {
  const params = useParams<{ lang: string }>();
  const lang = params.lang;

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

  const language = data?.languages.find((l) => l.code === lang);
  const levels = data?.levels ?? [];
  const lessons = (data?.lessons ?? []).filter((x) => x.language === lang);

  if (!language) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-24">
        <div className="text-4xl">🤔</div>
        <p className="mt-3 text-gray-500">未找到该语言课程</p>
        <Link href="/courses" className="btn-gradient mt-5 rounded-full px-6 py-2.5 text-sm font-bold">
          返回课程
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex items-center gap-4">
        <Link
          href="/courses"
          className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-gray-600 shadow-sm transition-colors hover:bg-gray-50"
        >
          ← 全部语言
        </Link>
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${language.gradient} text-3xl shadow-lg`}
        >
          {language.flag}
        </div>
        <div>
          <h1 className="text-2xl font-extrabold">{language.nameCn}</h1>
          <p className="text-sm text-gray-500">{language.name}</p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {levels.map((lv, i) => {
          const levelLessons = lessons.filter((x) => x.level === lv.code);
          return (
            <Link
              key={lv.code}
              href={`/courses/${lang}/${lv.code}`}
              className="game-card group animate-fade-up p-6 transition-transform hover:-translate-y-1"
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <div className="mb-3 flex items-center justify-between">
                <span
                  className="rounded-full px-3 py-1 text-xs font-bold text-white"
                  style={{ backgroundColor: lv.color }}
                >
                  {lv.code}
                </span>
                <span className="text-sm font-semibold text-gray-400">{lv.name}</span>
              </div>
              <h2 className="text-xl font-extrabold">{lv.nameCn}</h2>
              <p className="mt-2 min-h-[40px] text-sm text-gray-500">{lv.description}</p>
              <div className="mt-4 flex items-center gap-1 text-sm font-bold text-violet-600">
                共 {levelLessons.length} 节课
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
