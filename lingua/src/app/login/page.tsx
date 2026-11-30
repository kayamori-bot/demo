"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

type Mode = "login" | "register";

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setUser } = useAuth();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body =
        mode === "login" ? { email, password } : { email, username, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "操作失败，请重试");
        return;
      }
      setUser(data.user);
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex flex-1 items-center justify-center px-4 py-12">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/4 top-10 h-72 w-72 rounded-full bg-violet-200/50 blur-3xl" />
        <div className="absolute bottom-10 right-1/4 h-72 w-72 rounded-full bg-pink-200/50 blur-3xl" />
      </div>

      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="text-5xl">🪐</div>
          <h1 className="mt-3 text-2xl font-extrabold">
            {mode === "login" ? "欢迎回来" : "加入语星球"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {mode === "login"
              ? "登录继续你的学习之旅"
              : "免费注册，开启多语学习"}
          </p>
        </div>

        <div className="game-card p-6 sm:p-8">
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-full bg-gray-100 p-1">
            {(["login", "register"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  setError("");
                }}
                className={`rounded-full py-2 text-sm font-bold transition-colors ${
                  mode === m
                    ? "bg-white text-violet-600 shadow-sm"
                    : "text-gray-500"
                }`}
              >
                {m === "login" ? "登录" : "注册"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  用户名
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="你的昵称"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition-colors focus:border-violet-400 focus:bg-white"
                  required
                />
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                邮箱
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition-colors focus:border-violet-400 focus:bg-white"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                密码
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "register" ? "至少 6 个字符" : "你的密码"}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition-colors focus:border-violet-400 focus:bg-white"
                required
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-gradient w-full rounded-xl py-3 text-base font-bold disabled:opacity-60"
            >
              {loading
                ? "请稍候…"
                : mode === "login"
                  ? "登录"
                  : "注册并开始学习"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
