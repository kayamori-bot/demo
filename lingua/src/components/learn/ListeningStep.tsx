"use client";

import { useState } from "react";
import type { ListeningItem } from "@/lib/types";
import { speak } from "@/lib/speech";

export function ListeningStep({
  item,
  language,
  onComplete,
}: {
  item: ListeningItem;
  language: string;
  onComplete: (correct: number) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const isCorrect = selected !== null && selected === item.answer;

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-4 text-center text-sm font-semibold text-gray-400">
        听力训练
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-md">
        <div className="mb-6 flex flex-col items-center">
          <button
            onClick={() => speak(item.audioText, language)}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-3xl text-white shadow-lg transition-transform hover:scale-105"
          >
            🔊
          </button>
          <p className="mt-3 text-sm text-gray-500">点击播放，选择你听到的内容</p>
        </div>

        <h3 className="text-center text-lg font-bold">{item.question}</h3>
        <div className="mt-4 grid gap-3">
          {item.options.map((option, i) => {
            let cls =
              "border-gray-200 bg-white text-gray-800 hover:border-sky-300";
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
                onClick={() => {
                  if (selected === null) setSelected(i);
                }}
                className={`rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold transition-colors ${cls}`}
              >
                {option}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div className="animate-pop mt-4">
            <div className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-700">
              <span className="font-bold">原文：</span>
              {item.transcript}
              <span className="mt-1 block text-gray-500">{item.transcriptCn}</span>
            </div>
            <button
              onClick={() => onComplete(isCorrect ? 1 : 0)}
              className="btn-gradient mt-4 w-full rounded-xl py-3 text-sm font-bold"
            >
              完成听力练习 →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
