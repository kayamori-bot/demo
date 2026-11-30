"use client";

import { useState } from "react";
import type { GrammarItem } from "@/lib/types";

export function GrammarStep({
  grammar,
  onComplete,
}: {
  grammar: GrammarItem[];
  onComplete: (correct: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);

  const item = grammar[index];
  const isCorrect = selected !== null && selected === item.answer;

  function select(i: number) {
    if (selected !== null) return;
    setSelected(i);
    if (i === item.answer) setCorrect((c) => c + 1);
  }

  function next() {
    if (index + 1 < grammar.length) {
      setIndex(index + 1);
      setSelected(null);
    } else {
      onComplete(correct);
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-4 text-center text-sm font-semibold text-gray-400">
        语法练习 · {index + 1} / {grammar.length}
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-md">
        <h3 className="text-xl font-extrabold leading-relaxed">
          {item.question}
        </h3>
        <div className="mt-5 grid gap-3">
          {item.options.map((option, i) => {
            let cls =
              "border-gray-200 bg-white text-gray-800 hover:border-violet-300";
            if (selected !== null) {
              if (i === item.answer) {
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
                onClick={() => select(i)}
                className={`rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold transition-colors ${cls}`}
              >
                {option}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div className="animate-pop mt-4">
            <div
              className={`rounded-xl px-4 py-3 text-sm font-medium ${
                isCorrect
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {isCorrect ? "✅ 回答正确！" : "❌ 回答错误"}
              <span className="mt-1 block text-gray-600">
                {item.explanation}
              </span>
            </div>
            <button
              onClick={next}
              className="btn-gradient mt-4 w-full rounded-xl py-3 text-sm font-bold"
            >
              {index + 1 < grammar.length ? "下一题 →" : "完成语法练习 →"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
