import { NextResponse } from "next/server";
import { languages, levels } from "@/lib/data";
import { getAllLessons } from "@/lib/db";

export async function GET() {
  const lessons = await getAllLessons();
  return NextResponse.json({ languages, levels, lessons });
}
