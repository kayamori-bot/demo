import Link from "next/link";
import { languages, levels } from "@/lib/data";
import { getAllLessons, getProgress } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";

export default async function CoursesPage() {
  const userId = await getSessionUserId();
  const allLessons = await getAllLessons();
  const progress = userId ? await getProgress(userId) : [];
  const completedSet = new Set(
    progress.filter((p) => p.completed).map((p) => p.lesson_id)
  );

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold">课程中心</h1>
        <p className="mt-2 text-gray-500">
          选择语言，沿着科学分级路径稳步进阶
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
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
              className="group overflow-hidden rounded-3xl bg-white shadow-md transition-all hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                className={`flex items-center justify-between bg-gradient-to-br ${lang.gradient} px-6 py-8 text-white`}
              >
                <div className="text-5xl transition-transform group-hover:scale-110">
                  {lang.flag}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-extrabold">{lang.nameCn}</div>
                  <div className="text-white/80">{lang.name}</div>
                </div>
              </div>
              <div className="p-6">
                <div className="mb-3 flex flex-wrap gap-2">
                  {levels.map((lv) => (
                    <span
                      key={lv.code}
                      className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600"
                    >
                      {lv.code}
                    </span>
                  ))}
                </div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-semibold text-gray-600">
                    学习进度
                  </span>
                  <span className="font-bold text-violet-600">
                    {done}/{langLessons.length}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
