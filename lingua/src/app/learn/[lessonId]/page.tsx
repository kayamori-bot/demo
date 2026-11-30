"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import type { Lesson } from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { VocabStep } from "@/components/learn/VocabStep";
import { GrammarStep } from "@/components/learn/GrammarStep";
import { ListeningStep } from "@/components/learn/ListeningStep";
import { SpeakingStep } from "@/components/learn/SpeakingStep";
import { Confetti } from "@/components/learn/Confetti";

const stepLabels = ["单词", "语法", "听力", "口语"];

interface CompleteResult {
  xpEarned: number;
  completed: boolean;
  newAchievements: Array<{ name: string; icon: string }>;
  user: { xp: number } | null;
}

export default function LearnPage() {
  const params = useParams<{ lessonId: string }>();
  const lessonId = params.lessonId;
  const { refresh } = useAuth();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CompleteResult | null>(null);
  const correctRef = useRef(0);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/lessons/${lessonId}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "课程加载失败");
          return;
        }
        setLesson(data.lesson);
      } catch {
        setError("网络错误，请重试");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [lessonId]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <div className="text-center">
          <div className="animate-float text-5xl">🚀</div>
          <p className="mt-3 text-gray-500">课程加载中…</p>
        </div>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-gray-500">
        {error || "课程不存在"}
      </div>
    );
  }

  const totalQuestions =
    lesson.vocab.length +
    lesson.grammar.length +
    lesson.listening.length +
    lesson.speaking.length;

  function handleStepComplete(correct: number) {
    correctRef.current += correct;
    if (step === 3) {
      submit(correctRef.current);
    } else {
      setStep(step + 1);
    }
  }

  async function submit(correct: number) {
    setSubmitting(true);
    const score = Math.round((correct / totalQuestions) * 100);
    try {
      const res = await fetch(`/api/lessons/${lessonId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score }),
      });
      const data = await res.json();
      setResult(data);
      refresh();
    } catch {
      setResult({ xpEarned: 0, completed: false, newAchievements: [], user: null });
    } finally {
      setSubmitting(false);
      setStep(4);
    }
  }

  const showConfetti =
    result && (result.completed || result.newAchievements.length > 0);

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
      {showConfetti && <Confetti />}

      {/* 顶部信息 */}
      <div className="mb-6 flex items-center gap-3">
        <Link
          href={`/courses/${lesson.language}/${lesson.level}`}
          className="text-sm font-semibold text-gray-500 hover:text-gray-800"
        >
          ← 返回
        </Link>
        <div
          className="flex h-11 w-11 items-center justify-center rounded-2xl text-2xl"
          style={{ backgroundColor: `${lesson.color}1a` }}
        >
          {lesson.icon}
        </div>
        <div>
          <h1 className="font-extrabold">{lesson.title}</h1>
          <p className="text-xs text-gray-500">{lesson.titleCn}</p>
        </div>
      </div>

      {/* 进度步骤条 */}
      {step < 4 && (
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-xs font-bold">
            {stepLabels.map((label, i) => (
              <span
                key={label}
                className={
                  i === step
                    ? "text-violet-600"
                    : i < step
                      ? "text-green-500"
                      : "text-gray-300"
                }
              >
                {i < step ? "✓ " : ""}
                {label}
              </span>
            ))}
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
            <div
              className="progress-stripes h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500 transition-all duration-500"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* 各步骤内容 */}
      {step === 0 && (
        <VocabStep
          vocab={lesson.vocab}
          language={lesson.language}
          onComplete={handleStepComplete}
        />
      )}
      {step === 1 && (
        <GrammarStep grammar={lesson.grammar} onComplete={handleStepComplete} />
      )}
      {step === 2 && (
        <ListeningStep
          item={lesson.listening[0]}
          language={lesson.language}
          onComplete={handleStepComplete}
        />
      )}
      {step === 3 && (
        <SpeakingStep
          item={lesson.speaking[0]}
          language={lesson.language}
          onComplete={handleStepComplete}
        />
      )}

      {/* 完成/提交 */}
      {step === 4 && (
        <div className="animate-pop mx-auto w-full max-w-xl rounded-3xl bg-white p-8 text-center shadow-lg">
          {submitting ? (
            <>
              <div className="animate-float text-6xl">⏳</div>
              <p className="mt-4 font-bold">正在结算成绩…</p>
            </>
          ) : (
            <>
              <div className="text-6xl">
                {result?.completed ? "🎉" : "💪"}
              </div>
              <h2 className="mt-4 text-2xl font-extrabold">
                {result?.completed ? "课程完成！" : "继续加油！"}
              </h2>
              <p className="mt-2 text-gray-500">
                本次答对 {correctRef.current} / {totalQuestions} 题
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-violet-50 p-4">
                  <div className="text-2xl font-extrabold text-violet-600">
                    ⚡ +{result?.xpEarned ?? 0}
                  </div>
                  <div className="text-xs text-gray-500">获得经验</div>
                </div>
                <div className="rounded-2xl bg-amber-50 p-4">
                  <div className="text-2xl font-extrabold text-amber-600">
                    🏅 {result?.newAchievements.length ?? 0}
                  </div>
                  <div className="text-xs text-gray-500">新成就</div>
                </div>
              </div>

              {(result?.newAchievements.length ?? 0) > 0 && (
                <div className="mt-4 space-y-2">
                  {result!.newAchievements.map((a) => (
                    <div
                      key={a.name}
                      className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-50 to-pink-50 px-4 py-3 text-left"
                    >
                      <span className="text-2xl">{a.icon}</span>
                      <span className="font-bold text-gray-800">
                        解锁成就：{a.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={`/courses/${lesson.language}/${lesson.level}`}
                  className="flex-1 rounded-xl border border-gray-200 bg-white py-3 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50"
                >
                  返回课程列表
                </Link>
                <Link
                  href="/dashboard"
                  className="btn-gradient flex-1 rounded-xl py-3 text-sm font-bold"
                >
                  查看我的进度
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
