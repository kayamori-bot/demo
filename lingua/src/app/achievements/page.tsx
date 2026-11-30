import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getAllAchievements, getUserAchievements } from "@/lib/db";

export default async function AchievementsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const all = await getAllAchievements();
  const unlocked = new Set((await getUserAchievements(user.id)).map((a) => a.code));

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold">🏆 我的成就</h1>
        <p className="mt-2 text-gray-500">
          完成任务、积累经验、坚持学习，解锁属于你的徽章
        </p>
      </div>

      <div className="mb-8 flex items-center gap-4 rounded-3xl bg-white p-5 shadow-sm">
        <div className="text-5xl">🏅</div>
        <div className="flex-1">
          <div className="mb-2 flex items-center justify-between text-sm font-bold">
            <span className="text-gray-600">
              已解锁 {unlocked.size} / {all.length}
            </span>
            <span className="text-violet-600">
              {Math.round((unlocked.size / all.length) * 100)}%
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-pink-500 transition-all"
              style={{ width: `${(unlocked.size / all.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {all.map((a) => {
          const isUnlocked = unlocked.has(a.code);
          return (
            <div
              key={a.code}
              className={`rounded-3xl p-6 text-center transition-all ${
                isUnlocked
                  ? "bg-white shadow-md"
                  : "bg-white/60 opacity-70"
              }`}
            >
              <div
                className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full text-4xl ${
                  isUnlocked
                    ? "bg-gradient-to-br from-amber-100 to-pink-100"
                    : "bg-gray-100 grayscale"
                }`}
              >
                {a.icon}
              </div>
              <h3 className="mt-4 font-extrabold">{a.name}</h3>
              <p className="mt-1 min-h-[2.5rem] text-sm text-gray-500">
                {a.description}
              </p>
              <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-600">
                ⚡ +{a.xp} XP
              </div>
              {isUnlocked && (
                <div className="mt-2 text-xs font-bold text-green-600">
                  ✓ 已解锁
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
