import Link from "next/link";
import { languages, levels } from "@/lib/data";

const features = [
  { icon: "🗂️", title: "分级课程体系", desc: "从 A1 到 B1 的科学分级路径" },
  { icon: "🧠", title: "单词记忆", desc: "图文卡片 + 例句记忆" },
  { icon: "📝", title: "语法练习", desc: "即时反馈的选择题训练" },
  { icon: "🎤", title: "口语跟读", desc: "语音识别实时跟读练习" },
  { icon: "🎧", title: "听力训练", desc: "原声朗读与理解测验" },
  { icon: "📈", title: "进度追踪", desc: "经验值、连胜与学习轨迹" },
  { icon: "🧭", title: "个性化推荐", desc: "基于进度的智能学习路径" },
  { icon: "🏆", title: "成就与社区", desc: "徽章激励与学习伙伴交流" },
];

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* 背景装饰 */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-violet-200/50 blur-3xl" />
        <div className="absolute right-0 top-40 h-72 w-72 rounded-full bg-pink-200/50 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-sky-200/40 blur-3xl" />
      </div>

      {/* Hero */}
      <section className="mx-auto w-full max-w-6xl px-4 pt-16 pb-10 text-center sm:px-6 sm:pt-24">
        <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-1.5 text-sm font-semibold text-violet-600 shadow-sm">
          <span className="animate-float inline-block">🚀</span>
          沉浸式 · 游戏化 · 多语种学习
        </div>
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
          在玩中学，
          <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
            开口说世界
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-gray-500">
          语星球为英语、日语、韩语学习者打造一站式学习体验，涵盖分级课程、互动练习、进度追踪与成就激励。
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/courses"
            className="btn-gradient rounded-full px-8 py-3.5 text-base font-bold"
          >
            立即开始学习 →
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-gray-200 bg-white px-8 py-3.5 text-base font-bold text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
          >
            免费注册
          </Link>
        </div>

        {/* 统计 */}
        <div className="mx-auto mt-12 grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { n: "3", label: "主流语种" },
            { n: `${levels.length * 3}`, label: "分级等级" },
            { n: "4", label: "互动模块" },
            { n: "∞", label: "成长激励" },
          ].map((s) => (
            <div key={s.label} className="game-card px-4 py-5">
              <div className="text-3xl font-extrabold text-violet-600">
                {s.n}
              </div>
              <div className="mt-1 text-sm text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 语言选择 */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-extrabold sm:text-3xl">选择你的语言</h2>
          <p className="mt-2 text-gray-500">三大主流语言，从零开始也能轻松上手</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          {languages.map((lang) => (
            <Link
              key={lang.code}
              href={`/courses/${lang.code}`}
              className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${lang.gradient} p-6 text-white shadow-lg transition-transform hover:-translate-y-1`}
            >
              <div className="absolute -right-6 -top-6 text-8xl opacity-20 transition-transform group-hover:scale-110 group-hover:rotate-6">
                {lang.flag}
              </div>
              <div className="text-4xl">{lang.flag}</div>
              <h3 className="mt-4 text-2xl font-extrabold">{lang.nameCn}</h3>
              <p className="mt-1 text-white/80">{lang.name}</p>
              <div className="mt-5 inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-sm font-semibold backdrop-blur">
                开始学习 →
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 功能特性 */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-extrabold sm:text-3xl">全方位学习体验</h2>
          <p className="mt-2 text-gray-500">听说读写，一站打通</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="game-card p-6 transition-transform hover:-translate-y-1"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-pink-100 text-2xl">
                {f.icon}
              </div>
              <h3 className="mt-4 font-bold">{f.title}</h3>
              <p className="mt-1 text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500 px-6 py-14 text-center text-white shadow-xl">
          <div className="pointer-events-none absolute -left-10 -top-10 text-9xl opacity-10">
            🎉
          </div>
          <div className="pointer-events-none absolute -bottom-10 -right-10 text-9xl opacity-10">
            🏆
          </div>
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            今天就开始你的语言之旅
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-white/85">
            注册即开启学习，打卡积累经验值与连胜，和小伙伴一起成长。
          </p>
          <Link
            href="/login"
            className="mt-7 inline-block rounded-full bg-white px-8 py-3.5 text-base font-bold text-violet-600 shadow-lg transition-transform hover:-translate-y-0.5"
          >
            免费加入语星球
          </Link>
        </div>
      </section>
    </div>
  );
}
