import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { createComment, getComments } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const comments = await getComments(Number(id));
  return NextResponse.json({ comments });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const content = String(body.content ?? "").trim();
  if (!content) {
    return NextResponse.json({ error: "评论不能为空" }, { status: 400 });
  }

  const comment = await createComment(Number(id), userId, content);
  return NextResponse.json({ comment });
}
