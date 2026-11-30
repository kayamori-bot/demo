"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

interface Post {
  id: number;
  user_id: number;
  username: string;
  avatar: string;
  content: string;
  language: string;
  created_at: string;
}

interface Comment {
  id: number;
  post_id: number;
  user_id: number;
  username: string;
  avatar: string;
  content: string;
  created_at: string;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = Date.now();
  const diff = now - d.getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "刚刚";
  if (min < 60) return `${min} 分钟前`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} 小时前`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day} 天前`;
  return d.toLocaleDateString("zh-CN");
}

const LANGUAGE_LABELS: Record<string, string> = {
  cn: "🇨🇳 中文",
  en: "🇬🇧 英语",
  ja: "🇯🇵 日语",
  ko: "🇰🇷 韩语",
};

export default function CommunityPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState("");
  const [language, setLanguage] = useState("cn");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [comments, setComments] = useState<Record<number, Comment[]>>({});
  const [commentText, setCommentText] = useState<Record<number, string>>({});

  async function loadPosts() {
    try {
      const res = await fetch("/api/community", { cache: "no-store" });
      const data = await res.json();
      setPosts(data.posts ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  async function handlePost(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!content.trim()) return;
    setPosting(true);
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, language }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "发布失败");
        return;
      }
      setContent("");
      await loadPosts();
    } catch {
      setError("网络错误，请重试");
    } finally {
      setPosting(false);
    }
  }

  async function toggleComments(postId: number) {
    if (expanded === postId) {
      setExpanded(null);
      return;
    }
    setExpanded(postId);
    if (!comments[postId]) {
      try {
        const res = await fetch(`/api/community/${postId}/comments`, { cache: "no-store" });
        const data = await res.json();
        setComments((prev) => ({ ...prev, [postId]: data.comments ?? [] }));
      } catch {
        // ignore
      }
    }
  }

  async function handleComment(postId: number) {
    const text = (commentText[postId] ?? "").trim();
    if (!text) return;
    try {
      const res = await fetch(`/api/community/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "评论失败");
        return;
      }
      setCommentText((prev) => ({ ...prev, [postId]: "" }));
      setComments((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] ?? []), data.comment],
      }));
    } catch {
      setError("网络错误，请重试");
    }
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24 text-gray-400">
        加载中…
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold">学习社区</h1>
        <p className="mt-2 text-gray-500">分享学习心得，和语伴一起进步</p>
      </div>

      {/* 发帖 */}
      {user ? (
        <form onSubmit={handlePost} className="game-card mb-6 p-5">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="分享你的学习心得、问题或经验…"
            rows={3}
            maxLength={500}
            className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-violet-400"
          />
          <div className="mt-3 flex items-center justify-between">
            <div className="flex gap-2">
              {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLanguage(code)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                    language === code
                      ? "bg-violet-100 text-violet-700"
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="submit"
              disabled={posting || !content.trim()}
              className="btn-gradient rounded-full px-5 py-2 text-sm font-bold disabled:opacity-50"
            >
              {posting ? "发布中…" : "发布"}
            </button>
          </div>
          {error && <div className="mt-3 text-sm font-medium text-red-600">{error}</div>}
        </form>
      ) : (
        <div className="game-card mb-6 flex items-center justify-between p-5">
          <p className="text-sm text-gray-500">登录后即可发帖互动</p>
          <Link href="/login" className="btn-gradient rounded-full px-5 py-2 text-sm font-bold">
            去登录
          </Link>
        </div>
      )}

      {/* 帖子列表 */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="game-card p-10 text-center text-gray-400">
            <div className="mb-2 text-4xl">💬</div>
            还没有帖子，来发第一条吧！
          </div>
        ) : (
          posts.map((p) => (
            <div key={p.id} className="game-card p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-pink-100 text-xl">
                  {p.avatar}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{p.username}</div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span>{LANGUAGE_LABELS[p.language] ?? p.language}</span>
                    <span>·</span>
                    <span>{formatTime(p.created_at)}</span>
                  </div>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
                {p.content}
              </p>
              <button
                onClick={() => toggleComments(p.id)}
                className="mt-3 text-sm font-bold text-violet-600 transition-colors hover:text-violet-700"
              >
                💬 评论 {(comments[p.id] ?? []).length || ""}
              </button>

              {expanded === p.id && (
                <div className="mt-4 border-t border-gray-100 pt-4">
                  <div className="space-y-3">
                    {(comments[p.id] ?? []).map((c) => (
                      <div key={c.id} className="flex items-start gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm">
                          {c.avatar}
                        </span>
                        <div className="min-w-0 flex-1 rounded-xl bg-gray-50 px-3 py-2">
                          <div className="flex items-baseline justify-between">
                            <span className="text-xs font-bold">{c.username}</span>
                            <span className="text-[10px] text-gray-400">
                              {formatTime(c.created_at)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-sm text-gray-700">{c.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {user ? (
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={commentText[p.id] ?? ""}
                        onChange={(e) =>
                          setCommentText((prev) => ({ ...prev, [p.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleComment(p.id);
                        }}
                        placeholder="写下你的评论…"
                        className="flex-1 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm outline-none transition-colors focus:border-violet-400"
                      />
                      <button
                        onClick={() => handleComment(p.id)}
                        className="rounded-full bg-violet-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-violet-700"
                      >
                        发送
                      </button>
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-gray-400">
                      <Link href="/login" className="text-violet-600 underline">
                        登录
                      </Link>{" "}
                      后参与评论
                    </p>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
