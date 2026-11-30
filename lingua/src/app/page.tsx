"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

const features = [
  { icon: "📚", title: "分级课程体系", desc: "英语、日语、韩语，从入门到中级循序渐进" },
  { icon: "🧠", title: "互动式学习", desc: "单词记忆、语法练习、口语跟读、听力训练" },
  { icon: "📈", title: "进度追踪", desc: "记录每一节课的学习进度与掌握程度" },
  { icon: "🏆", title: "成就激励", desc: "徽章、等级、连胜，让坚持看得见" },
];

const languages = [
  { flag: "🇬🇧", name: "英语", desc: "English", gradient: "from-indigo-500 to-blue-500" },
  { flag: "🇯🇵", name: "日语", desc: "日本語", gradient: "from-rose-500 to-pink-500" },
  { flag: "🇰🇷", name: "韩语", desc: "한국어", gradient: "from-emerald-500 to-teal-500" },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      {/* Hero */}
      <section className="relative overflow-hidden py-16 text-center sm:py-24">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/4 top-10 h-40 w-40 animate-float rounded-full bg-violet-200/50 blur-3xl" />
          <div className="absolute right-1/4 top-24 h-48 w-48 animate-float rounded-full bg-pink-200/50 blur-3xl" style={{ animationDelay: "1s" }} />
          <div className="absolute bottom-0 left-1/3 h-40 w-40 animate-float rounded-full bg-sky-200/40 blur-3xl" style={{ animationDelay: "2s" }} />
        </div>

        <div className="mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-violet-200 bg-white/70 px-4 py-1.5 text-sm font-semibold text-violet-600 shadow-sm">
          <span>🪐</span> 沉浸式多语种学习星球
        </div>

        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
          在<span className="bg-gradient-to-r from-violet-600 to-pink-500 bg-clip-text text-transparent">语星球</span>
          ，轻松掌握一门新语言
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-gray-500 sm:text-lg">
          覆盖英语、日语、韩语的分级课程与互动练习，配合进度追踪与成就系统，让每一次学习都像闯关一样有趣。
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/courses" className="btn-gradient rounded-full px-8 py-3.5 text-base font-bold">
            开始学习 →
          </Link>
          {!user && (
            <Link href="/login" className="rounded-full border border-gray-200 bg-white px-8 py-3.5 text-base font-bold text-gray-700 shadow-sm transition-colors hover:bg-gray-50">
              免费注册
            </Link>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {languages.map((l) => (
            <Link
              key={l.name}
              href={`/courses/${l.name === "英语" ? "en" : l.name === "日语" ? "ja" : "ko"}`}
              className={`flex items-center gap-2 rounded-2xl bg-gradient-to-br ${l.gradient} px-5 py-3 text-white shadow-lg transition-transform hover:scale-105`}
            >
              <span className="text-2xl">{l.flag}</span>
              <span className="text-left">
                <span className="block text-sm font-bold leading-tight">{l.name}</span>
                <span className="block text-xs text-white/70">{l.desc}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="grid gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f, i) => (
          <div
            key={f.title}
            className="game-card animate-fade-up p-6"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-pink-100 text-2xl">
              {f.icon}
            </div>
            <h3 className="text-lg font-bold">{f.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-gray-500">{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
