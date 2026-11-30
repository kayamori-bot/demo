import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { createUser, getUserByEmail } from "@/lib/db";
import { SESSION_COOKIE, signSessionToken } from "@/lib/auth";

const AVATARS = ["🦊", "🐼", "🐨", "🦁", "🐸", "🐰", "🐯", "🐙"];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const username = String(body.username ?? "").trim();
    const password = String(body.password ?? "");

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "请输入有效的邮箱地址" }, { status: 400 });
    }
    if (!username || username.length < 2) {
      return NextResponse.json({ error: "用户名至少 2 个字符" }, { status: 400 });
    }
    if (!password || password.length < 6) {
      return NextResponse.json({ error: "密码至少 6 个字符" }, { status: 400 });
    }

    if (await getUserByEmail(email)) {
      return NextResponse.json({ error: "该邮箱已被注册" }, { status: 409 });
    }

    const hash = await bcrypt.hash(password, 10);
    const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    const user = await createUser(email, username, hash, avatar);

    const token = await signSessionToken(user.id);
    const store = await cookies();
    store.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.json({ user });
  } catch (e) {
    return NextResponse.json({ error: "注册失败，请重试" }, { status: 500 });
  }
}
