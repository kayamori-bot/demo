import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { createPost, getPosts } from "@/lib/db";
import { checkAndUnlockAchievements } from "@/lib/game";

export async function GET() {
  const posts = getPosts();
  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const body = await request.json();
  const content = String(body.content ?? "").trim();
  const language = String(body.language ?? "cn").trim();

  if (!content) {
    return NextResponse.json({ error: "内容不能为空" }, { status: 400 });
  }
  if (content.length > 500) {
    return NextResponse.json({ error: "内容最多 500 字" }, { status: 400 });
  }

  const post = createPost(userId, content, language);
  const newAchievements = checkAndUnlockAchievements(userId);
  return NextResponse.json({ post, newAchievements });
}
