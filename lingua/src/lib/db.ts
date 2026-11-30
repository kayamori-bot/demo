import { Pool } from "pg";
import path from "node:path";
import fs from "node:fs";
import { lookup } from "node:dns/promises";
import { lessons, achievements } from "./data";
import type {
  Achievement,
  Lesson,
  LessonMeta,
  ProgressRecord,
  User,
} from "./types";

// 数据层：PostgreSQL（DATABASE_URL）为主，未配置时回退到本地 SQLite（开发用）。
// 生产运行时为 Node.js 20，不支持 node:sqlite，因此 node:sqlite 仅在回退分支懒加载。

type SqliteDb = {
  exec: (sql: string) => void;
  prepare: (sql: string) => {
    run: (...params: unknown[]) => { changes: number; lastInsertRowid: number | bigint };
    get: (...params: unknown[]) => Record<string, unknown> | undefined;
    all: (...params: unknown[]) => Record<string, unknown>[];
  };
};

let pool: Pool | null = null;
let sqlite: SqliteDb | null = null;
let usingPg: boolean | null = null;
let ready = false;

const PG_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    username TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    avatar TEXT NOT NULL DEFAULT '🦊',
    xp INTEGER NOT NULL DEFAULT 0,
    streak INTEGER NOT NULL DEFAULT 0,
    last_study_date TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS lessons (
    id TEXT PRIMARY KEY,
    language TEXT NOT NULL,
    level TEXT NOT NULL,
    ord INTEGER NOT NULL,
    title TEXT NOT NULL,
    title_cn TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT NOT NULL,
    color TEXT NOT NULL,
    vocab TEXT NOT NULL,
    grammar TEXT NOT NULL,
    listening TEXT NOT NULL,
    speaking TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS user_progress (
    user_id INTEGER NOT NULL,
    lesson_id TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    score INTEGER NOT NULL DEFAULT 0,
    completed_at TEXT,
    PRIMARY KEY (user_id, lesson_id)
  )`,
  `CREATE TABLE IF NOT EXISTS achievements (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT NOT NULL,
    xp INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS user_achievements (
    user_id INTEGER NOT NULL,
    achievement_code TEXT NOT NULL,
    unlocked_at TEXT NOT NULL,
    PRIMARY KEY (user_id, achievement_code)
  )`,
  `CREATE TABLE IF NOT EXISTS posts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    language TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS comments (
    id SERIAL PRIMARY KEY,
    post_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
];

const SQLITE_SCHEMA = PG_SCHEMA.map((s) =>
  s.replace(/SERIAL PRIMARY KEY/g, "INTEGER PRIMARY KEY AUTOINCREMENT")
);

function now(): string {
  return new Date().toISOString();
}

function toPg(sql: string): string {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
}

// 优先读取完整连接串；否则用拆分后的 PG_* 变量拼装（规避部署平台对
// 单个环境变量长度及敏感命名 SECRET/PASSWORD 的限制）。
function getDatabaseUrl(): string | undefined {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const host = process.env.PG_HOST;
  const user = process.env.PG_USER;
  const password = process.env.PG_PW;
  if (!host || !user || !password) return undefined;
  const port = process.env.PG_PORT ? `:${process.env.PG_PORT}` : "";
  const name = process.env.PG_DB ?? "postgres";
  return `postgresql://${user}:${password}@${host}${port}/${name}`;
}

function sslConfig(url: string): { rejectUnauthorized: boolean } | undefined {
  if (process.env.DATABASE_SSL === "false") return undefined;
  const isLocal = /localhost|127\.0\.0\.1|::1/i.test(url);
  const wantsSsl = /sslmode=require|sslmode=verify/i.test(url);
  return !isLocal || wantsSsl ? { rejectUnauthorized: false } : undefined;
}

// 解析 postgresql:// 连接串为连接参数（不依赖额外依赖包）。
function parsePgUrl(url: string): {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
} {
  const m = url.match(
    /^postgres(?:ql)?:\/\/([^:]*):([^@]*)@([^:/]+)(?::(\d+))?\/(.*)$/
  );
  if (!m) throw new Error("无效的 PostgreSQL 连接串");
  return {
    user: decodeURIComponent(m[1]),
    password: decodeURIComponent(m[2]),
    host: m[3],
    port: m[4] ? Number(m[4]) : 5432,
    database: decodeURIComponent(m[5]),
  };
}

// 将主机名解析为 IPv4 地址，规避运行时无 IPv6 路由导致的 ENETUNREACH。
async function resolveHost4(host: string): Promise<string> {
  if (/^[\d.]+$/.test(host) || host.includes(":")) return host;
  try {
    const { address } = await lookup(host, { family: 4 });
    return address;
  } catch {
    return host;
  }
}

async function ensureDriver(): Promise<void> {
  if (ready) return;

  const databaseUrl = getDatabaseUrl();
  if (databaseUrl) {
    usingPg = true;
    const cfg = parsePgUrl(databaseUrl);
    const host = await resolveHost4(cfg.host);
    pool = new Pool({
      host,
      port: cfg.port,
      user: cfg.user,
      password: cfg.password,
      database: cfg.database,
      max: 5,
      ssl: sslConfig(databaseUrl),
    });
    for (const stmt of PG_SCHEMA) {
      await pool.query(stmt);
    }
  } else {
    usingPg = false;
    const mod = await import("node:sqlite");
    const { DatabaseSync } = mod as unknown as {
      DatabaseSync: new (file: string) => SqliteDb;
    };
    const dir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const db = new DatabaseSync(path.join(dir, "lingua.db"));
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA foreign_keys = ON;");
    for (const stmt of SQLITE_SCHEMA) {
      db.exec(stmt);
    }
    sqlite = db;
  }

  await seed();
  ready = true;
}

async function seed(): Promise<void> {
  const countRow = await qOne<{ c: number | string }>(
    "SELECT COUNT(*) AS c FROM lessons"
  );
  if (Number(countRow?.c ?? 0) > 0) return;

  for (const l of lessons) {
    await qExec(
      `INSERT INTO lessons (id, language, level, ord, title, title_cn, description, icon, color, vocab, grammar, listening, speaking)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        l.id,
        l.language,
        l.level,
        l.order,
        l.title,
        l.titleCn,
        l.description,
        l.icon,
        l.color,
        JSON.stringify(l.vocab),
        JSON.stringify(l.grammar),
        JSON.stringify(l.listening),
        JSON.stringify(l.speaking),
      ]
    );
  }

  for (const a of achievements) {
    await qExec(
      "INSERT INTO achievements (code, name, description, icon, xp) VALUES (?, ?, ?, ?, ?)",
      [a.code, a.name, a.description, a.icon, a.xp]
    );
  }
}

async function qAll<T>(sql: string, params: unknown[] = []): Promise<T[]> {
  if (usingPg) {
    const r = await pool!.query(toPg(sql), params);
    return r.rows as T[];
  }
  return sqlite!.prepare(sql).all(...params) as unknown as T[];
}

async function qOne<T>(sql: string, params: unknown[] = []): Promise<T | undefined> {
  if (usingPg) {
    const r = await pool!.query(toPg(sql), params);
    return r.rows[0] as T | undefined;
  }
  return sqlite!.prepare(sql).get(...params) as unknown as T | undefined;
}

async function qExec(sql: string, params: unknown[] = []): Promise<number> {
  if (usingPg) {
    const r = await pool!.query(toPg(sql), params);
    return r.rowCount ?? 0;
  }
  const r = sqlite!.prepare(sql).run(...params);
  return Number(r.changes);
}

async function qInsert(table: string, cols: string[], values: unknown[]): Promise<number> {
  const placeholders = values.map(() => "?").join(", ");
  const colList = cols.join(", ");
  if (usingPg) {
    const r = await pool!.query(
      `INSERT INTO ${table} (${colList}) VALUES (${toPg(placeholders)}) RETURNING id`,
      values
    );
    return Number(r.rows[0].id);
  }
  const r = sqlite!.prepare(`INSERT INTO ${table} (${colList}) VALUES (${placeholders})`).run(...values);
  return Number(r.lastInsertRowid);
}

interface UserRow {
  id: number;
  email: string;
  username: string;
  password_hash: string;
  avatar: string;
  xp: number;
  streak: number;
  last_study_date: string | null;
  created_at: string;
}

function toUser(row: UserRow): User {
  return {
    id: Number(row.id),
    email: row.email,
    username: row.username,
    avatar: row.avatar,
    xp: Number(row.xp),
    streak: Number(row.streak),
    last_study_date: row.last_study_date,
    created_at: row.created_at,
  };
}

interface LessonRow {
  id: string;
  language: Lesson["language"];
  level: Lesson["level"];
  ord: number;
  title: string;
  title_cn: string;
  description: string;
  icon: string;
  color: string;
  vocab: string;
  grammar: string;
  listening: string;
  speaking: string;
}

function toLessonMeta(row: LessonRow): LessonMeta {
  return {
    id: row.id,
    language: row.language,
    level: row.level,
    order: Number(row.ord),
    title: row.title,
    titleCn: row.title_cn,
    description: row.description,
    icon: row.icon,
    color: row.color,
  };
}

function toLesson(row: LessonRow): Lesson {
  return {
    ...toLessonMeta(row),
    vocab: JSON.parse(row.vocab),
    grammar: JSON.parse(row.grammar),
    listening: JSON.parse(row.listening),
    speaking: JSON.parse(row.speaking),
  };
}

export async function getUserByEmail(
  email: string
): Promise<(User & { password_hash: string }) | null> {
  await ensureDriver();
  const row = await qOne<UserRow>("SELECT * FROM users WHERE email = ?", [email]);
  return row ? { ...toUser(row), password_hash: row.password_hash } : null;
}

export async function getUserById(id: number): Promise<User | null> {
  await ensureDriver();
  const row = await qOne<UserRow>("SELECT * FROM users WHERE id = ?", [id]);
  return row ? toUser(row) : null;
}

export async function createUser(
  email: string,
  username: string,
  passwordHash: string,
  avatar: string
): Promise<User> {
  await ensureDriver();
  const id = await qInsert(
    "users",
    ["email", "username", "password_hash", "avatar", "created_at"],
    [email, username, passwordHash, avatar, now()]
  );
  return (await getUserById(id))!;
}

export async function addXp(userId: number, amount: number): Promise<void> {
  await ensureDriver();
  await qExec("UPDATE users SET xp = xp + ? WHERE id = ?", [amount, userId]);
}

export async function updateStreak(
  userId: number,
  streak: number,
  lastStudyDate: string
): Promise<void> {
  await ensureDriver();
  await qExec("UPDATE users SET streak = ?, last_study_date = ? WHERE id = ?", [
    streak,
    lastStudyDate,
    userId,
  ]);
}

export async function getAllLessons(): Promise<LessonMeta[]> {
  await ensureDriver();
  const rows = await qAll<LessonRow>(
    "SELECT * FROM lessons ORDER BY language, level, ord"
  );
  return rows.map(toLessonMeta);
}

export async function getLessonById(id: string): Promise<Lesson | null> {
  await ensureDriver();
  const row = await qOne<LessonRow>("SELECT * FROM lessons WHERE id = ?", [id]);
  return row ? toLesson(row) : null;
}

export async function getLessonsByLanguage(language: string): Promise<LessonMeta[]> {
  await ensureDriver();
  const rows = await qAll<LessonRow>(
    "SELECT * FROM lessons WHERE language = ? ORDER BY level, ord",
    [language]
  );
  return rows.map(toLessonMeta);
}

export async function getProgress(userId: number): Promise<ProgressRecord[]> {
  await ensureDriver();
  const rows = await qAll<{
    lesson_id: string;
    completed: number;
    score: number;
    completed_at: string | null;
  }>("SELECT * FROM user_progress WHERE user_id = ?", [userId]);
  return rows.map((r) => ({
    lesson_id: r.lesson_id,
    completed: Number(r.completed),
    score: Number(r.score),
    completed_at: r.completed_at,
  }));
}

export async function getCompletedCount(userId: number): Promise<number> {
  await ensureDriver();
  const row = await qOne<{ c: number | string }>(
    "SELECT COUNT(*) AS c FROM user_progress WHERE user_id = ? AND completed = 1",
    [userId]
  );
  return Number(row?.c ?? 0);
}

export async function saveProgress(
  userId: number,
  lessonId: string,
  score: number
): Promise<{ completed: boolean; xpEarned: number }> {
  await ensureDriver();
  const existing = await qOne<{ completed: number; score: number }>(
    "SELECT * FROM user_progress WHERE user_id = ? AND lesson_id = ?",
    [userId, lessonId]
  );

  const completed = score >= 60;
  const xpEarned = completed ? 20 : 5;
  const ts = now();

  if (existing) {
    const wasCompleted = Number(existing.completed) === 1;
    const betterScore = score > Number(existing.score);
    await qExec(
      "UPDATE user_progress SET score = ?, completed = ?, completed_at = ? WHERE user_id = ? AND lesson_id = ?",
      [
        betterScore ? score : existing.score,
        wasCompleted || completed ? 1 : 0,
        wasCompleted || completed ? ts : null,
        userId,
        lessonId,
      ]
    );
    if (!wasCompleted && completed) await addXp(userId, xpEarned);
  } else {
    await qExec(
      "INSERT INTO user_progress (user_id, lesson_id, completed, score, completed_at) VALUES (?, ?, ?, ?, ?)",
      [userId, lessonId, completed ? 1 : 0, score, completed ? ts : null]
    );
    if (completed) await addXp(userId, xpEarned);
  }

  return { completed, xpEarned: completed ? xpEarned : 0 };
}

export async function getAllAchievements(): Promise<Achievement[]> {
  await ensureDriver();
  const rows = await qAll<{
    code: string;
    name: string;
    description: string;
    icon: string;
    xp: number;
  }>("SELECT * FROM achievements ORDER BY xp");
  return rows.map((r) => ({
    code: r.code,
    name: r.name,
    description: r.description,
    icon: r.icon,
    xp: Number(r.xp),
  }));
}

export async function getUserAchievements(
  userId: number
): Promise<Array<{ code: string; unlocked_at: string }>> {
  await ensureDriver();
  return qAll<{ code: string; unlocked_at: string }>(
    "SELECT achievement_code AS code, unlocked_at FROM user_achievements WHERE user_id = ?",
    [userId]
  );
}

export async function unlockAchievement(
  userId: number,
  code: string
): Promise<{ unlocked: boolean; xp: number }> {
  await ensureDriver();
  const existing = await qOne(
    "SELECT 1 AS x FROM user_achievements WHERE user_id = ? AND achievement_code = ?",
    [userId, code]
  );
  if (existing) return { unlocked: false, xp: 0 };

  await qExec(
    "INSERT INTO user_achievements (user_id, achievement_code, unlocked_at) VALUES (?, ?, ?)",
    [userId, code, now()]
  );
  const all = await getAllAchievements();
  const achievement = all.find((a) => a.code === code);
  const xp = achievement ? achievement.xp : 0;
  if (xp > 0) await addXp(userId, xp);
  return { unlocked: true, xp };
}

export interface Post {
  id: number;
  user_id: number;
  username: string;
  avatar: string;
  content: string;
  language: string;
  created_at: string;
}

export async function getPosts(): Promise<Post[]> {
  await ensureDriver();
  const rows = await qAll<Post>(
    `SELECT p.id, p.user_id, p.content, p.language, p.created_at, u.username, u.avatar
     FROM posts p JOIN users u ON u.id = p.user_id
     ORDER BY p.id DESC LIMIT 100`
  );
  return rows.map((r) => ({ ...r, id: Number(r.id), user_id: Number(r.user_id) }));
}

export async function createPost(
  userId: number,
  content: string,
  language: string
): Promise<Post> {
  await ensureDriver();
  const id = await qInsert("posts", ["user_id", "content", "language", "created_at"], [
    userId,
    content,
    language,
    now(),
  ]);
  const row = await qOne<Post>(
    `SELECT p.id, p.user_id, p.content, p.language, p.created_at, u.username, u.avatar
     FROM posts p JOIN users u ON u.id = p.user_id WHERE p.id = ?`,
    [id]
  );
  return { ...row!, id: Number(row!.id), user_id: Number(row!.user_id) };
}

export interface Comment {
  id: number;
  post_id: number;
  user_id: number;
  username: string;
  avatar: string;
  content: string;
  created_at: string;
}

export async function getComments(postId: number): Promise<Comment[]> {
  await ensureDriver();
  const rows = await qAll<Comment>(
    `SELECT c.id, c.post_id, c.user_id, c.content, c.created_at, u.username, u.avatar
     FROM comments c JOIN users u ON u.id = c.user_id
     WHERE c.post_id = ? ORDER BY c.id ASC`,
    [postId]
  );
  return rows.map((r) => ({
    ...r,
    id: Number(r.id),
    post_id: Number(r.post_id),
    user_id: Number(r.user_id),
  }));
}

export async function createComment(
  postId: number,
  userId: number,
  content: string
): Promise<Comment> {
  await ensureDriver();
  const id = await qInsert(
    "comments",
    ["post_id", "user_id", "content", "created_at"],
    [postId, userId, content, now()]
  );
  const row = await qOne<Comment>(
    `SELECT c.id, c.post_id, c.user_id, c.content, c.created_at, u.username, u.avatar
     FROM comments c JOIN users u ON u.id = c.user_id WHERE c.id = ?`,
    [id]
  );
  return { ...row!, id: Number(row!.id), post_id: Number(row!.post_id), user_id: Number(row!.user_id) };
}

export async function getUserPostCount(userId: number): Promise<number> {
  await ensureDriver();
  const row = await qOne<{ c: number | string }>(
    "SELECT COUNT(*) AS c FROM posts WHERE user_id = ?",
    [userId]
  );
  return Number(row?.c ?? 0);
}

export async function getLanguageCount(userId: number): Promise<number> {
  await ensureDriver();
  const row = await qOne<{ c: number | string }>(
    `SELECT COUNT(DISTINCT l.language) AS c
     FROM user_progress p JOIN lessons l ON l.id = p.lesson_id
     WHERE p.user_id = ? AND p.completed = 1`,
    [userId]
  );
  return Number(row?.c ?? 0);
}
