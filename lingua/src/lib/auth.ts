import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getUserById } from "./db";
import type { User } from "./types";

const SECRET = new TextEncoder().encode(
  process.env.APP_SIGN || process.env.JWT_SECRET || "lingua-dev-secret-change-me"
);

export const SESSION_COOKIE = "lingua_session";

export async function signSessionToken(userId: number): Promise<string> {
  return await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifySessionToken(
  token: string
): Promise<number | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    const uid = payload.uid;
    return typeof uid === "number" ? uid : null;
  } catch {
    return null;
  }
}

export async function getSessionUserId(): Promise<number | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getSessionUser(): Promise<User | null> {
  const uid = await getSessionUserId();
  if (!uid) return null;
  return await getUserById(uid);
}
