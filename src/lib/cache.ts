import { Redis } from "@upstash/redis";
import { Quiz } from "./types";

const memoryCache = new Map<string, string>();

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

function cacheKey(exam: string, date: string): string {
  return `quiz:${exam}:${date}`;
}

function lockKey(exam: string, date: string): string {
  return `lock:quiz:${exam}:${date}`;
}

function getSecondsUntilEndOfDay(): number {
  const now = new Date();
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const diffMs = endOfDay.getTime() - now.getTime();
  return Math.max(Math.floor(diffMs / 1000), 60);
}

/* ─────────────────────────────────────────────
   GET CACHED QUIZ
──────────────────────────────────────────── */

export async function getCachedQuiz(
  exam: string,
  date: string,
): Promise<Quiz | null> {
  const key = cacheKey(exam, date);
  const redis = getRedis();

  if (redis) {
    try {
      const cached = await redis.get<Quiz>(key);
      if (cached) return cached;
    } catch {}
  }

  const local = memoryCache.get(key);
  if (local) return JSON.parse(local);

  return null;
}

/* ─────────────────────────────────────────────
   SET CACHED QUIZ
──────────────────────────────────────────── */

export async function setCachedQuiz(
  exam: string,
  date: string,
  quiz: Quiz,
): Promise<void> {
  const key = cacheKey(exam, date);
  const ttl = getSecondsUntilEndOfDay();
  const redis = getRedis();

  if (redis) {
    try {
      await redis.set(key, quiz, { ex: ttl });
    } catch {}
  }

  memoryCache.set(key, JSON.stringify(quiz));
}

/* ─────────────────────────────────────────────
   REDIS LOCK SYSTEM
──────────────────────────────────────────── */

export async function acquireQuizLock(
  exam: string,
  date: string,
): Promise<boolean> {
  const redis = getRedis();
  if (!redis) return true;

  const key = lockKey(exam, date);

  try {
    const result = await redis.set(key, "locked", {
      nx: true,
      ex: 60,
    });

    return result === "OK";
  } catch {
    return false;
  }
}

export async function releaseQuizLock(
  exam: string,
  date: string,
): Promise<void> {
  const redis = getRedis();
  if (!redis) return;

  const key = lockKey(exam, date);

  try {
    await redis.del(key);
  } catch {}
}

export async function waitForQuiz(
  exam: string,
  date: string,
  timeoutMs = 15000,
): Promise<Quiz | null> {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    const quiz = await getCachedQuiz(exam, date);
    if (quiz) return quiz;

    await new Promise((r) => setTimeout(r, 500));
  }

  return null;
}
