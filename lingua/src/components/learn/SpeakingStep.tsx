"use client";

import { useRef, useState } from "react";
import type { SpeakingItem } from "@/lib/types";
import {
  createSpeechRecognition,
  langCode,
  similarity,
  speak,
} from "@/lib/speech";

export function SpeakingStep({
  item,
  language,
  onComplete,
}: {
  item: SpeakingItem;
  language: string;
  onComplete: (correct: number) => void;
}) {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [done, setDone] = useState(false);
  const [supported] = useState(() => createSpeechRecognition() !== null);
  const recRef = useRef<ReturnType<typeof createSpeechRecognition>>(null);

  function startRecording() {
    const rec = createSpeechRecognition();
    if (!rec) return;
    recRef.current = rec;
    rec.lang = langCode(language);
    rec.interimResults = false;
    rec.continuous = false;
    let finalText = "";

    rec.onresult = (event: any) => {
      let text = "";
      for (let i = 0; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }
      finalText = text;
      setTranscript(text);
    };
    rec.onend = () => {
      setRecording(false);
      setDone(true);
    };
    rec.onerror = () => {
      setRecording(false);
      setDone(true);
    };

    setTranscript("");
    setDone(false);
    setRecording(true);
    rec.start();
  }

  const score = similarity(transcript, item.sentence);
  const isCorrect = done && transcript.trim() !== "" && score >= 0.55;

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="mb-4 text-center text-sm font-semibold text-gray-400">
        口语跟读
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-md">
        <div className="rounded-2xl bg-gradient-to-br from-pink-50 to-violet-50 p-5 text-center">
          <div className="text-2xl font-extrabold">{item.sentence}</div>
          {item.reading && (
            <div className="mt-1 text-sm text-gray-400">{item.reading}</div>
          )}
          <div className="mt-2 text-sm text-gray-600">{item.translation}</div>
        </div>

        <div className="mt-5 flex justify-center gap-3">
          <button
            onClick={() => speak(item.sentence, language)}
            className="flex h-14 items-center gap-2 rounded-full border border-gray-200 bg-white px-6 text-base font-bold text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
          >
            🔊 播放示范
          </button>
          {supported && (
            <button
              onClick={startRecording}
              disabled={recording}
              className={`flex h-14 items-center gap-2 rounded-full px-6 text-base font-bold text-white shadow-lg transition-all ${
                recording
                  ? "animate-pulse bg-red-500"
                  : "btn-gradient"
              }`}
            >
              {recording ? "🎙️ 正在聆听…" : "🎤 开始跟读"}
            </button>
          )}
        </div>

        {!supported && (
          <div className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
            ⚠️ 当前浏览器不支持语音识别，你可以自行朗读后继续。
          </div>
        )}

        {transcript && (
          <div className="mt-4 rounded-xl bg-gray-50 px-4 py-3 text-sm">
            <span className="font-bold text-gray-500">识别结果：</span>
            <span className="text-gray-800">{transcript}</span>
          </div>
        )}

        {done && transcript.trim() !== "" && (
          <div className="animate-pop mt-4 rounded-xl px-4 py-3 text-sm font-medium">
            {isCorrect ? (
              <div className="bg-green-50 text-green-700">
                🎉 发音很棒！相似度 {Math.round(score * 100)}%
              </div>
            ) : (
              <div className="bg-orange-50 text-orange-600">
                💪 还可以再练练哦，相似度 {Math.round(score * 100)}%
              </div>
            )}
          </div>
        )}

        <button
          onClick={() => onComplete(isCorrect ? 1 : 0)}
          className="btn-gradient mt-5 w-full rounded-xl py-3 text-sm font-bold"
        >
          完成口语练习 →
        </button>
      </div>
    </div>
  );
}
