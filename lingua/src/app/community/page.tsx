"use client";

import { useCallback, useEffect, useState } from "react";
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

const langTags: Record<string, { label: string; color: string }> = {
  cn: { label: "中文", color: "bg-sky-100 text-sky-700" },
  en: { label: "English", color: "bg-indigo-100 text-indigo-700" },
  ja: { label: "日本語", color: "bg-rose-100 text-rose-700" },
  ko: { label: "한국어", color: "bg-emerald-100 text-emerald-700" },
};

function formatDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "刚刚";
  if (min < 60) return `${min} 分钟前`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour} 小时前`;
  const day = Math.floor(hour / 24);
  if (day < 7) return `${day} 天前`;
  return d.toLocaleDateString("zh-CN");
}

export default function CommunityPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState("");
  const [language, setLanguage] = useState("cn");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [toast, setToast] = useState("");

  const loadPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/community", { cache: "no-store" });
      const data = await res.json();
      setPosts(data.posts ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  async function handlePost(e: React.FormEvent) {
    e.preventDefault();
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
        setToast(data.error || "发布失败");
        return;
      }
      setContent("");
      await loadPosts();
      if (data.newAchievements?.length > 0) {
        setToast(`🎉 解锁新成就：${data.newAchievements[0].name}`);
      }
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="mb-2 text-3xl font-extrabold">💬 学习社区</h1>
      <p className="mb-6 text-gray-500">和语伴们分享心得、互相打气</p>

      {toast && (
        <div className="mb-4 animate-pop rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
          {toast}
        </div>
      )}

      {/* 发布框 */}
      {user ? (
        <form
          onSubmit={handlePost}
          className="mb-8 rounded-3xl bg-white p-5 shadow-sm"
        >
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-pink-100 text-lg">
              {user.avatar}
            </span>
            <span className="font-bold">{user.username}</span>
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="分享你的学习心得、打卡记录或问题…"
            rows={3}
            maxLength={500}
            className="w-full resize-none rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition-colors focus:border-violet-400 focus:bg-white"
          />
          <div className="mt-3 flex items-center justify-between">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm font-semibold text-gray-600 outline-none"
            >
              {Object.entries(langTags).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={posting || !content.trim()}
              className="btn-gradient rounded-full px-6 py-2 text-sm font-bold disabled:opacity-50"
            >
              {posting ? "发布中…" : "发布"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-8 rounded-3xl bg-white p-6 text-center shadow-sm">
          <p className="text-gray-500">登录后即可发帖交流</p>
          <Link
            href="/login"
            className="btn-gradient mt-3 inline-block rounded-full px-6 py-2 text-sm font-bold"
          >
            去登录
          </Link>
        </div>
      )}

      {/* 帖子列表 */}
      {loading ? (
        <div className="py-10 text-center text-gray-400">加载中…</div>
      ) : posts.length === 0 ? (
        <div className="py-10 text-center text-gray-400">
          还没有帖子，来发第一帖吧！
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}

function PostCard({ post }: { post: Post }) {
  const { user } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const tag = langTags[post.language] ?? langTags.cn;

  async function loadComments() {
    const res = await fetch(`/api/community/${post.id}/comments`, {
      cache: "no-store",
    });
    const data = await res.json();
    setComments(data.comments ?? []);
  }

  function toggle() {
    if (!expanded) {
      loadComments();
      setExpanded(true);
    } else {
      setExpanded(false);
    }
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/community/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: comment }),
      });
      if (res.ok) {
        setComment("");
        await loadComments();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-pink-100 text-xl">
          {post.avatar}
        </span>
        <div className="flex-1">
          <div className="font-bold">{post.username}</div>
          <div className="text-xs text-gray-400">{formatDate(post.created_at)}</div>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${tag.color}`}>
          {tag.label}
        </span>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-gray-800">{post.content}</p>
      <button
        onClick={toggle}
        className="mt-3 text-sm font-semibold text-violet-600 hover:text-violet-700"
      >
        {expanded ? "收起评论" : `💬 评论 (${comments.length})`}
      </button>

      {expanded && (
        <div className="mt-4 border-t border-gray-100 pt-4">
          {comments.map((c) => (
            <div key={c.id} className="mb-3 flex items-start gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-base">
                {c.avatar}
              </span>
              <div className="rounded-2xl bg-gray-50 px-3 py-2">
                <div className="text-xs font-bold text-gray-600">
                  {c.username}
                  <span className="ml-2 font-normal text-gray-400">
                    {formatDate(c.created_at)}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-gray-700">{c.content}</p>
              </div>
            </div>
          ))}

          {user ? (
            <form onSubmit={submitComment} className="mt-3 flex gap-2">
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="写下你的评论…"
                className="flex-1 rounded-full border border-gray-200 bg-gray-50 px-4 py-2 text-sm outline-none focus:border-violet-400"
              />
              <button
                type="submit"
                disabled={submitting || !comment.trim()}
                className="rounded-full bg-violet-600 px-5 py-2 text-sm font-bold text-white disabled:opacity-50"
              >
                发送
              </button>
            </form>
          ) : (
            <Link href="/login" className="text-sm font-semibold text-violet-600">
              登录后参与评论 →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
