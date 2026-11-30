import Link from "next/link";
import { notFound } from "next/navigation";
import { languages, levels } from "@/lib/data";
import { getLessonsByLanguage, getProgress } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";

export default async function LevelPage({
  params,
}: {
  params: Promise<{ lang: string; level: string }>;
}) {
  const { lang, level } = await params;
  const language = languages.find((l) => l.code === lang);
  const levelMeta = levels.find((l) => l.code === level);
  if (!language || !levelMeta) notFound();

  const userId = await getSessionUserId();
  const lessons = (await getLessonsByLanguage(lang)).filter(
    (l) => l.level === level
  );
  const progress = userId ? await getProgress(userId) : [];
  const progressMap = new Map(
    progress.map((p) => [p.lesson_id, p])
  );

  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
      <Link
        href={`/courses/${lang}`}
        className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-gray-500 hover:text-gray-800"
      >
        ← 返回{language.nameCn}课程
      </Link>

      <div className="mb-8">
        <div
          className="mb-3 inline-flex rounded-full px-3 py-1 text-sm font-extrabold text-white"
          style={{ backgroundColor: levelMeta.color }}
        >
          {levelMeta.code} · {levelMeta.nameCn}
        </div>
        <h1 className="text-3xl font-extrabold">
          {language.nameCn} {levelMeta.nameCn}课程
        </h1>
        <p className="mt-2 text-gray-500">{levelMeta.description}</p>
      </div>

      <div className="space-y-4">
        {lessons.map((lesson, idx) => {
          const p = progressMap.get(lesson.id);
          const completed = p?.completed === 1;
          return (
            <Link
              key={lesson.id}
              href={`/learn/${lesson.id}`}
              className="group flex items-center gap-4 rounded-3xl bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl"
                style={{ backgroundColor: `${lesson.color}1a` }}
              >
                {lesson.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-400">
                    第 {idx + 1} 课
                  </span>
                  {completed && (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-bold text-green-600">
                      ✓ 已完成
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-bold">
                  {lesson.title}
                  <span className="ml-2 text-sm font-normal text-gray-500">
                    {lesson.titleCn}
                  </span>
                </h3>
                <p className="mt-0.5 truncate text-sm text-gray-500">
                  {lesson.description}
                </p>
              </div>
              <div className="shrink-0 text-gray-300 transition-transform group-hover:translate-x-1 group-hover:text-violet-500">
                →
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
