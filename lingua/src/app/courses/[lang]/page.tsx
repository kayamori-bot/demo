import Link from "next/link";
import { notFound } from "next/navigation";
import { languages, levels } from "@/lib/data";
import { getLessonsByLanguage, getProgress } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";

export default async function LanguagePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const language = languages.find((l) => l.code === lang);
  if (!language) notFound();

  const userId = await getSessionUserId();
  const lessons = await getLessonsByLanguage(lang);
  const progress = userId ? await getProgress(userId) : [];
  const completedSet = new Set(
    progress.filter((p) => p.completed).map((p) => p.lesson_id)
  );

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <Link
        href="/courses"
        className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-gray-500 hover:text-gray-800"
      >
        ← 返回课程中心
      </Link>

      <div
        className={`mb-8 flex items-center gap-5 rounded-3xl bg-gradient-to-br ${language.gradient} px-7 py-8 text-white shadow-lg`}
      >
        <div className="text-6xl">{language.flag}</div>
        <div>
          <h1 className="text-3xl font-extrabold">{language.nameCn}</h1>
          <p className="mt-1 text-white/85">{language.name}</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {levels.map((lv) => {
          const levelLessons = lessons.filter((l) => l.level === lv.code);
          const done = levelLessons.filter((l) => completedSet.has(l.id)).length;
          const pct =
            levelLessons.length > 0
              ? Math.round((done / levelLessons.length) * 100)
              : 0;
          return (
            <Link
              key={lv.code}
              href={`/courses/${lang}/${lv.code}`}
              className="group rounded-3xl bg-white p-6 shadow-md transition-all hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                className="mb-4 inline-flex rounded-full px-3 py-1 text-sm font-extrabold text-white"
                style={{ backgroundColor: lv.color }}
              >
                {lv.code} · {lv.nameCn}
              </div>
              <h2 className="text-xl font-extrabold">{lv.name}</h2>
              <p className="mt-1 min-h-[2.5rem] text-sm text-gray-500">
                {lv.description}
              </p>
              <div className="mt-4 mb-2 flex items-center justify-between text-sm">
                <span className="font-semibold text-gray-500">
                  {levelLessons.length} 节课
                </span>
                <span className="font-bold text-violet-600">
                  {done}/{levelLessons.length}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
