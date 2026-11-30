import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { recordStudy } from "@/lib/game";
import { getUserById } from "@/lib/db";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  let body: { score?: number } = {};
  try {
    body = await request.json();
  } catch {
    // ignore
  }
  const score = Math.max(0, Math.min(100, Math.round(Number(body.score) || 0)));

  const result = await recordStudy(userId, id, score);
  const user = await getUserById(userId);

  return NextResponse.json({ ...result, user });
}
