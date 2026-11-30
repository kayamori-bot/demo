"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { Lesson } from "@/lib/types";
import { VocabStep } from "@/components/learn/VocabStep";
import { GrammarStep } from "@/components/learn/GrammarStep";
import { ListeningStep } from "@/components/learn/ListeningStep";
import { SpeakingStep } from "@/components/learn/SpeakingStep";
import { Confetti } from "@/components/learn/Confetti";
import { useAuth } from "@/components/AuthProvider";

interface Result {
  xpEarned: number;
  completed: boolean;
  newAchievements: Array<{ code: string; name: string; icon: string; description: string }>;
}

const steps = ["单词", "语法", "听力", "口语"];

export default function LearnPage() {
  const params = useParams<{ lessonId: string }>();
  const lessonId = params.lessonId;
  const router = useRouter();
  const { user, refresh } = useAuth();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [step, setStep] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/lessons/${lessonId}`, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "课程加载失败");
        setLesson(data.lesson);
      } catch (e) {
        setError(e instanceof Error ? e.message : "课程加载失败");
      } finally {
        setLoading(false);
      }
    })();
  }, [lessonId]);

  async function submit(score: number) {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/lessons/${lessonId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score }),
      });
      const data = await res.json();
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) throw new Error(data.error || "提交失败");
      setResult({
        xpEarned: data.xpEarned,
        completed: data.completed,
        newAchievements: data.newAchievements ?? [],
      });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "提交失败");
    } finally {
      setSubmitting(false);
    }
  }

  function advance(c: number, stepTotal: number) {
    setCorrect((prev) => prev + c);
    setTotal((prev) => prev + stepTotal);
    setStep((s) => s + 1);
  }

  function finishSpeaking(c: number) {
    const finalCorrect = correct + c;
    const finalTotal = total + 1;
    const score = finalTotal > 0 ? Math.round((finalCorrect / finalTotal) * 100) : 0;
    submit(score);
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-gray-400">
        加载中…
      </div>
    );
  }

  if (error && !lesson) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center py-24">
        <div className="text-4xl">😢</div>
        <p className="mt-3 text-gray-500">{error}</p>
        <Link href="/courses" className="btn-gradient mt-5 rounded-full px-6 py-2.5 text-sm font-bold">
          返回课程
        </Link>
      </div>
    );
  }

  if (!lesson) return null;

  // 结果页
  if (result) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        {result.completed && <Confetti />}
        <div className="animate-pop text-6xl">{result.completed ? "🎉" : "💪"}</div>
        <h1 className="mt-4 text-3xl font-extrabold">
          {result.completed ? "课程完成！" : "继续加油！"}
        </h1>
        <p className="mt-2 text-gray-500">
          {result.completed
            ? `太棒了，获得 ${result.xpEarned} 经验值`
            : `再试一次，达到 60 分即可完成课程`}
        </p>

        {result.newAchievements.length > 0 && (
          <div className="mt-6 w-full space-y-2">
            {result.newAchievements.map((a) => (
              <div key={a.code} className="game-card flex items-center gap-3 p-4 text-left">
                <span className="text-3xl">{a.icon}</span>
                <div>
                  <div className="font-bold text-amber-600">🏅 解锁新成就</div>
                  <div className="text-sm font-semibold">{a.name}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              setResult(null);
              setStep(0);
              setCorrect(0);
              setTotal(0);
            }}
            className="btn-gradient rounded-full px-6 py-3 text-sm font-bold"
          >
            再学一次
          </button>
          <Link
            href="/courses"
            className="rounded-full border border-gray-200 bg-white px-6 py-3 text-sm font-bold text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
          >
            继续学习其他课程
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <Link
          href="/courses"
          className="text-sm font-bold text-gray-400 transition-colors hover:text-gray-600"
        >
          ← 退出课程
        </Link>
        <div className="mt-3 flex items-center gap-3">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl"
            style={{ backgroundColor: `${lesson.color}18` }}
          >
            {lesson.icon}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-extrabold">{lesson.title}</h1>
            <p className="text-sm text-gray-500">{lesson.titleCn}</p>
          </div>
        </div>
      </div>

      {/* 步骤进度条 */}
      <div className="mb-8 flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s} className="flex flex-1 flex-col items-center gap-1">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                i < step
                  ? "bg-green-500 text-white"
                  : i === step
                    ? "bg-violet-600 text-white"
                    : "bg-gray-200 text-gray-400"
              }`}
            >
              {i < step ? "✓" : i + 1}
            </div>
            <span
              className={`text-xs font-semibold ${
                i === step ? "text-violet-600" : "text-gray-400"
              }`}
            >
              {s}
            </span>
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600">
          {error}
        </div>
      )}

      {!user && (
        <div className="mb-4 flex items-center justify-between rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
          <span>登录后可保存学习进度与成就</span>
          <Link href="/login" className="font-bold underline">
            去登录
          </Link>
        </div>
      )}

      {submitting ? (
        <div className="flex flex-col items-center justify-center py-24 text-gray-400">
          <div className="mb-3 text-4xl animate-float">⏳</div>
          正在保存结果…
        </div>
      ) : step === 0 ? (
        <VocabStep
          vocab={lesson.vocab}
          language={lesson.language}
          onComplete={(c) => advance(c, lesson.vocab.length)}
        />
      ) : step === 1 ? (
        <GrammarStep
          grammar={lesson.grammar}
          onComplete={(c) => advance(c, lesson.grammar.length)}
        />
      ) : step === 2 ? (
        <ListeningStep
          item={lesson.listening[0]}
          language={lesson.language}
          onComplete={(c) => advance(c, 1)}
        />
      ) : step === 3 ? (
        <SpeakingStep
          item={lesson.speaking[0]}
          language={lesson.language}
          onComplete={finishSpeaking}
        />
      ) : null}
    </div>
  );
}
