"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { LanguageMeta, LevelMeta, LessonMeta, ProgressRecord } from "@/lib/types";

interface CoursesData {
  languages: LanguageMeta[];
  levels: LevelMeta[];
  lessons: LessonMeta[];
}

export default function LevelPage() {
  const params = useParams<{ lang: string; level: string }>();
  const { lang, level } = params;

  const [data, setData] = useState<CoursesData | null>(null);
  const [progress, setProgress] = useState<ProgressRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [coursesRes, progressRes] = await Promise.all([
          fetch("/api/courses", { cache: "no-store" }),
          fetch("/api/progress", { cache: "no-store" }),
        ]);
        setData(await coursesRes.json());
        const p = await progressRes.json();
        setProgress(p.progress ?? []);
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
  const levelMeta = data?.levels.find((l) => l.code === level);
  const lessons = (data?.lessons ?? [])
    .filter((x) => x.language === lang && x.level === level)
    .sort((a, b) => a.order - b.order);

  if (!language || !levelMeta) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-24">
        <div className="text-4xl">🤔</div>
        <p className="mt-3 text-gray-500">未找到该等级课程</p>
        <Link href="/courses" className="btn-gradient mt-5 rounded-full px-6 py-2.5 text-sm font-bold">
          返回课程
        </Link>
      </div>
    );
  }

  const completedSet = new Set(
    progress.filter((p) => p.completed).map((p) => p.lesson_id)
  );

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex items-center gap-4">
        <Link
          href={`/courses/${lang}`}
          className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-gray-600 shadow-sm transition-colors hover:bg-gray-50"
        >
          ← 等级
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold">
            {language.flag} {language.nameCn} · {levelMeta.nameCn}
          </h1>
          <p className="text-sm text-gray-500">{levelMeta.description}</p>
        </div>
      </div>

      <div className="space-y-3">
        {lessons.map((lesson) => {
          const done = completedSet.has(lesson.id);
          return (
            <Link
              key={lesson.id}
              href={`/learn/${lesson.id}`}
              className="game-card group flex items-center gap-4 p-5 transition-transform hover:-translate-y-0.5"
            >
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl"
                style={{ backgroundColor: `${lesson.color}18` }}
              >
                {lesson.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="truncate text-lg font-bold">{lesson.title}</h3>
                  <span className="shrink-0 text-sm text-gray-400">{lesson.titleCn}</span>
                </div>
                <p className="truncate text-sm text-gray-500">{lesson.description}</p>
              </div>
              <div
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                  done ? "bg-green-100 text-green-700" : "bg-violet-100 text-violet-600"
                }`}
              >
                {done ? "✅ 已完成" : "开始学习"}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
