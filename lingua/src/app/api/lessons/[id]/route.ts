import { NextResponse } from "next/server";
import { getLessonById, getProgress } from "@/lib/db";
import { getSessionUserId } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const lesson = await getLessonById(id);
  if (!lesson) {
    return NextResponse.json({ error: "课程不存在" }, { status: 404 });
  }

  const userId = await getSessionUserId();
  let progress = null;
  if (userId) {
    progress =
      (await getProgress(userId)).find((p) => p.lesson_id === id) ?? null;
  }

  return NextResponse.json({ lesson, progress });
}
