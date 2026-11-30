export type LanguageCode = "en" | "ja" | "ko";

export type LevelCode = "A1" | "A2" | "B1";

export interface VocabItem {
  word: string;
  reading?: string;
  meaning: string;
  example: string;
  exampleCn: string;
}

export interface GrammarItem {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface ListeningItem {
  question: string;
  options: string[];
  answer: number;
  transcript: string;
  transcriptCn: string;
  audioText: string;
}

export interface SpeakingItem {
  sentence: string;
  reading?: string;
  translation: string;
}

export interface Lesson {
  id: string;
  language: LanguageCode;
  level: LevelCode;
  order: number;
  title: string;
  titleCn: string;
  description: string;
  icon: string;
  color: string;
  vocab: VocabItem[];
  grammar: GrammarItem[];
  listening: ListeningItem[];
  speaking: SpeakingItem[];
}

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  nameCn: string;
  flag: string;
  color: string;
  gradient: string;
}

export interface LevelMeta {
  code: LevelCode;
  name: string;
  nameCn: string;
  description: string;
  color: string;
}

export interface Achievement {
  code: string;
  name: string;
  description: string;
  icon: string;
  xp: number;
}

export interface User {
  id: number;
  email: string;
  username: string;
  avatar: string;
  xp: number;
  streak: number;
  last_study_date: string | null;
  created_at: string;
}

export interface LessonMeta {
  id: string;
  language: LanguageCode;
  level: LevelCode;
  order: number;
  title: string;
  titleCn: string;
  description: string;
  icon: string;
  color: string;
}

export interface ProgressRecord {
  lesson_id: string;
  completed: number;
  score: number;
  completed_at: string | null;
}
