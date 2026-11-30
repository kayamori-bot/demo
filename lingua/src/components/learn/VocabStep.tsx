"use client";

import { useMemo, useState } from "react";
import type { VocabItem } from "@/lib/types";
import { speak } from "@/lib/speech";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function VocabStep({
  vocab,
  language,
  onComplete,
}: {
  vocab: VocabItem[];
  language: string;
  onComplete: (correct: number) => void;
}) {
  const [phase, setPhase] = useState<"review" | "quiz">("review");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);

  const quiz = useMemo(
    () =>
      vocab.map((v) => {
        const distractors = shuffle(
          vocab.filter((x) => x.word !== v.word).map((x) => x.meaning)
        ).slice(0, 3);
        return {
          word: v.word,
          reading: v.reading,
          options: shuffle([v.meaning, ...distractors]),
          answer: v.meaning,
        };
      }),
    [vocab]
  );

  const current = vocab[index];
  const currentQuiz = quiz[quizIndex];

  function handleQuizSelect(option: string, i: number) {
    if (selected !== null) return;
    setSelected(i);
    const isCorrect = option === currentQuiz.answer;
    if (isCorrect) setCorrect((c) => c + 1);
  }

  function nextQuiz() {
    if (quizIndex + 1 < quiz.length) {
      setQuizIndex(quizIndex + 1);
      setSelected(null);
    } else {
      onComplete(correct);
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      {phase === "review" ? (
        <div>
          <div className="mb-4 text-center text-sm font-semibold text-gray-400">
            单词记忆 · {index + 1} / {vocab.length}
          </div>
          <div
            onClick={() => setFlipped(!flipped)}
            className="relative mx-auto flex min-h-[260px] cursor-pointer items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500 to-fuchsia-500 p-8 text-center text-white shadow-xl transition-transform"
            style={{ perspective: "1000px" }}
          >
            <div className="animate-pop" key={flipped ? "back" : "front"}>
              {!flipped ? (
                <>
                  <div className="text-4xl font-extrabold">{current.word}</div>
                  {current.reading && (
                    <div className="mt-2 text-lg text-white/80">
                      {current.reading}
                    </div>
                  )}
                  <div className="mt-6 text-sm text-white/60">
                    点击卡片查看释义
                  </div>
                </>
              ) : (
                <>
                  <div className="text-3xl font-extrabold">
                    {current.meaning}
                  </div>
                  <div className="mt-4 text-white/90">{current.example}</div>
                  <div className="mt-1 text-sm text-white/60">
                    {current.exampleCn}
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <button
              onClick={() => {
                setFlipped(false);
                setIndex(Math.max(0, index - 1));
              }}
              disabled={index === 0}
              className="rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-bold text-gray-600 disabled:opacity-40"
            >
              ← 上一个
            </button>
            {index < vocab.length - 1 ? (
              <button
                onClick={() => {
                  setFlipped(false);
                  setIndex(index + 1);
                }}
                className="btn-gradient rounded-full px-6 py-2.5 text-sm font-bold"
              >
                下一个 →
              </button>
            ) : (
              <button
                onClick={() => setPhase("quiz")}
                className="btn-gradient rounded-full px-6 py-2.5 text-sm font-bold"
              >
                开始测验 →
              </button>
            )}
          </div>
        </div>
      ) : (
        <div>
          <div className="mb-4 text-center text-sm font-semibold text-gray-400">
            单词测验 · {quizIndex + 1} / {quiz.length}
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-extrabold">{currentQuiz.word}</div>
                {currentQuiz.reading && (
                  <div className="mt-1 text-sm text-gray-400">
                    {currentQuiz.reading}
                  </div>
                )}
              </div>
              <button
                onClick={() => speak(currentQuiz.word, language)}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-100 text-xl transition-transform hover:scale-105"
                title="播放发音"
              >
                🔊
              </button>
            </div>
            <div className="mt-5 grid gap-3">
              {currentQuiz.options.map((option, i) => {
                let cls =
                  "border-gray-200 bg-white text-gray-800 hover:border-violet-300";
                if (selected !== null) {
                  if (option === currentQuiz.answer) {
                    cls = "border-green-400 bg-green-50 text-green-700";
                  } else if (i === selected) {
                    cls = "border-red-300 bg-red-50 text-red-600";
                  } else {
                    cls = "border-gray-200 bg-white text-gray-400 opacity-60";
                  }
                }
                return (
                  <button
                    key={i}
                    onClick={() => handleQuizSelect(option, i)}
                    className={`rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold transition-colors ${cls}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {selected !== null && (
              <button
                onClick={nextQuiz}
                className="btn-gradient mt-5 w-full rounded-xl py-3 text-sm font-bold"
              >
                {quizIndex + 1 < quiz.length ? "下一题 →" : "完成单词练习 →"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
