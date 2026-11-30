import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";
import { lessons, achievements } from "./data";
import type {
  Achievement,
  Lesson,
  LessonMeta,
  ProgressRecord,
  User,
} from "./types";

let db: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (db) return db;
  const dir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "lingua.db");
  db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  initSchema(db);
  seed(db);
  return db;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      username TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      avatar TEXT NOT NULL DEFAULT '🦊',
      xp INTEGER NOT NULL DEFAULT 0,
      streak INTEGER NOT NULL DEFAULT 0,
      last_study_date TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lessons (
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
    );

    CREATE TABLE IF NOT EXISTS user_progress (
      user_id INTEGER NOT NULL,
      lesson_id TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      score INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      PRIMARY KEY (user_id, lesson_id)
    );

    CREATE TABLE IF NOT EXISTS achievements (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL,
      xp INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_achievements (
      user_id INTEGER NOT NULL,
      achievement_code TEXT NOT NULL,
      unlocked_at TEXT NOT NULL,
      PRIMARY KEY (user_id, achievement_code)
    );

    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      language TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

function seed(db: DatabaseSync) {
  const count = db.prepare("SELECT COUNT(*) AS c FROM lessons").get() as {
    c: number;
  };
  if (count.c > 0) return;

  const insertLesson = db.prepare(`
    INSERT INTO lessons (id, language, level, ord, title, title_cn, description, icon, color, vocab, grammar, listening, speaking)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const l of lessons) {
    insertLesson.run(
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
      JSON.stringify(l.speaking)
    );
  }

  const insertAchievement = db.prepare(`
    INSERT INTO achievements (code, name, description, icon, xp)
    VALUES (?, ?, ?, ?, ?)
  `);
  for (const a of achievements) {
    insertAchievement.run(a.code, a.name, a.description, a.icon, a.xp);
  }
}

// ---------- 类型安全的行映射 ----------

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
    id: row.id,
    email: row.email,
    username: row.username,
    avatar: row.avatar,
    xp: row.xp,
    streak: row.streak,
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
    order: row.ord,
    title: row.title,
    titleCn: row.title_cn,
    description: row.description,
    icon: row.icon,
    color: row.color,
  };
}

function toLesson(row: LessonRow): Lesson {
  return {
    id: row.id,
    language: row.language,
    level: row.level,
    order: row.ord,
    title: row.title,
    titleCn: row.title_cn,
    description: row.description,
    icon: row.icon,
    color: row.color,
    vocab: JSON.parse(row.vocab),
    grammar: JSON.parse(row.grammar),
    listening: JSON.parse(row.listening),
    speaking: JSON.parse(row.speaking),
  };
}

// ---------- 用户 ----------

export function getUserByEmail(email: string): (User & { password_hash: string }) | null {
  const row = getDb()
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email) as UserRow | undefined;
  return row
    ? { ...toUser(row), password_hash: row.password_hash }
    : null;
}

export function getUserById(id: number): User | null {
  const row = getDb().prepare("SELECT * FROM users WHERE id = ?").get(id) as
    | UserRow
    | undefined;
  return row ? toUser(row) : null;
}

export function createUser(
  email: string,
  username: string,
  passwordHash: string,
  avatar: string
): User {
  const now = new Date().toISOString();
  const result = getDb()
    .prepare(
      "INSERT INTO users (email, username, password_hash, avatar, created_at) VALUES (?, ?, ?, ?, ?)"
    )
    .run(email, username, passwordHash, avatar, now);
  return getUserById(Number(result.lastInsertRowid))!;
}

export function addXp(userId: number, amount: number) {
  getDb()
    .prepare("UPDATE users SET xp = xp + ? WHERE id = ?")
    .run(amount, userId);
}

export function updateStreak(userId: number, streak: number, lastStudyDate: string) {
  getDb()
    .prepare("UPDATE users SET streak = ?, last_study_date = ? WHERE id = ?")
    .run(streak, lastStudyDate, userId);
}

// ---------- 课程 ----------

export function getAllLessons(): LessonMeta[] {
  const rows = getDb()
    .prepare("SELECT * FROM lessons ORDER BY language, level, ord")
    .all() as unknown as LessonRow[];
  return rows.map(toLessonMeta);
}

export function getLessonById(id: string): Lesson | null {
  const row = getDb().prepare("SELECT * FROM lessons WHERE id = ?").get(id) as
    | LessonRow
    | undefined;
  return row ? toLesson(row) : null;
}

export function getLessonsByLanguage(language: string): LessonMeta[] {
  const rows = getDb()
    .prepare("SELECT * FROM lessons WHERE language = ? ORDER BY level, ord")
    .all(language) as unknown as LessonRow[];
  return rows.map(toLessonMeta);
}

// ---------- 进度 ----------

export function getProgress(userId: number): ProgressRecord[] {
  const rows = getDb()
    .prepare("SELECT * FROM user_progress WHERE user_id = ?")
    .all(userId) as Array<{
    lesson_id: string;
    completed: number;
    score: number;
    completed_at: string | null;
  }>;
  return rows.map((r) => ({
    lesson_id: r.lesson_id,
    completed: r.completed,
    score: r.score,
    completed_at: r.completed_at,
  }));
}

export function getCompletedCount(userId: number): number {
  const row = getDb()
    .prepare(
      "SELECT COUNT(*) AS c FROM user_progress WHERE user_id = ? AND completed = 1"
    )
    .get(userId) as { c: number };
  return row.c;
}

export function saveProgress(
  userId: number,
  lessonId: string,
  score: number
): { completed: boolean; xpEarned: number } {
  const now = new Date().toISOString();
  const existing = getDb()
    .prepare("SELECT * FROM user_progress WHERE user_id = ? AND lesson_id = ?")
    .get(userId, lessonId) as
    | { completed: number; score: number }
    | undefined;

  const completed = score >= 60;
  const xpEarned = completed ? 20 : 5;

  if (existing) {
    const wasCompleted = existing.completed === 1;
    const betterScore = score > existing.score;
    getDb()
      .prepare(
        "UPDATE user_progress SET score = ?, completed = ?, completed_at = ? WHERE user_id = ? AND lesson_id = ?"
      )
      .run(
        betterScore ? score : existing.score,
        wasCompleted || completed ? 1 : 0,
        wasCompleted || completed ? now : null,
        userId,
        lessonId
      );
    // 只有首次完成才给满额经验
    if (!wasCompleted && completed) addXp(userId, xpEarned);
    else if (betterScore && !completed) addXp(userId, 0);
  } else {
    getDb()
      .prepare(
        "INSERT INTO user_progress (user_id, lesson_id, completed, score, completed_at) VALUES (?, ?, ?, ?, ?)"
      )
      .run(userId, lessonId, completed ? 1 : 0, score, completed ? now : null);
    if (completed) addXp(userId, xpEarned);
  }

  return { completed, xpEarned: completed ? xpEarned : 0 };
}

// ---------- 成就 ----------

export function getAllAchievements(): Achievement[] {
  const rows = getDb()
    .prepare("SELECT * FROM achievements ORDER BY xp")
    .all() as Array<{
    code: string;
    name: string;
    description: string;
    icon: string;
    xp: number;
  }>;
  return rows.map((r) => ({
    code: r.code,
    name: r.name,
    description: r.description,
    icon: r.icon,
    xp: r.xp,
  }));
}

export function getUserAchievements(userId: number): Array<{
  code: string;
  unlocked_at: string;
}> {
  return getDb()
    .prepare(
      "SELECT achievement_code AS code, unlocked_at FROM user_achievements WHERE user_id = ?"
    )
    .all(userId) as Array<{ code: string; unlocked_at: string }>;
}

export function unlockAchievement(
  userId: number,
  code: string
): { unlocked: boolean; xp: number } {
  const existing = getDb()
    .prepare(
      "SELECT 1 AS x FROM user_achievements WHERE user_id = ? AND achievement_code = ?"
    )
    .get(userId, code);
  if (existing) return { unlocked: false, xp: 0 };

  const now = new Date().toISOString();
  getDb()
    .prepare(
      "INSERT INTO user_achievements (user_id, achievement_code, unlocked_at) VALUES (?, ?, ?)"
    )
    .run(userId, code, now);
  const achievement = getAllAchievements().find((a) => a.code === code);
  const xp = achievement ? achievement.xp : 0;
  if (xp > 0) addXp(userId, xp);
  return { unlocked: true, xp };
}

// ---------- 社区 ----------

export interface Post {
  id: number;
  user_id: number;
  username: string;
  avatar: string;
  content: string;
  language: string;
  created_at: string;
}

export function getPosts(): Post[] {
  return getDb()
    .prepare(
      `SELECT p.id, p.user_id, p.content, p.language, p.created_at, u.username, u.avatar
       FROM posts p JOIN users u ON u.id = p.user_id
       ORDER BY p.id DESC LIMIT 100`
    )
    .all() as unknown as Post[];
}

export function createPost(
  userId: number,
  content: string,
  language: string
): Post {
  const now = new Date().toISOString();
  const result = getDb()
    .prepare(
      "INSERT INTO posts (user_id, content, language, created_at) VALUES (?, ?, ?, ?)"
    )
    .run(userId, content, language, now);
  const row = getDb()
    .prepare(
      `SELECT p.id, p.user_id, p.content, p.language, p.created_at, u.username, u.avatar
       FROM posts p JOIN users u ON u.id = p.user_id WHERE p.id = ?`
    )
    .get(Number(result.lastInsertRowid)) as unknown as Post;
  return row;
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

export function getComments(postId: number): Comment[] {
  return getDb()
    .prepare(
      `SELECT c.id, c.post_id, c.user_id, c.content, c.created_at, u.username, u.avatar
       FROM comments c JOIN users u ON u.id = c.user_id
       WHERE c.post_id = ? ORDER BY c.id ASC`
    )
    .all(postId) as unknown as Comment[];
}

export function createComment(
  postId: number,
  userId: number,
  content: string
): Comment {
  const now = new Date().toISOString();
  const result = getDb()
    .prepare(
      "INSERT INTO comments (post_id, user_id, content, created_at) VALUES (?, ?, ?, ?)"
    )
    .run(postId, userId, content, now);
  const row = getDb()
    .prepare(
      `SELECT c.id, c.post_id, c.user_id, c.content, c.created_at, u.username, u.avatar
       FROM comments c JOIN users u ON u.id = c.user_id WHERE c.id = ?`
    )
    .get(Number(result.lastInsertRowid)) as unknown as Comment;
  return row;
}

// ---------- 统计 ----------

export function getUserPostCount(userId: number): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS c FROM posts WHERE user_id = ?")
    .get(userId) as { c: number };
  return row.c;
}

export function getLanguageCount(userId: number): number {
  const row = getDb()
    .prepare(
      `SELECT COUNT(DISTINCT l.language) AS c
       FROM user_progress p JOIN lessons l ON l.id = p.lesson_id
       WHERE p.user_id = ? AND p.completed = 1`
    )
    .get(userId) as { c: number };
  return row.c;
}

export function getDbHandle() {
  return getDb();
}
