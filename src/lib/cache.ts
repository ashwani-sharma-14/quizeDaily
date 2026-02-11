import { Redis } from "@upstash/redis";
import { Quiz } from "./types";

// In-memory fallback (local dev only)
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

// ─────────────────────────────────────────────
// Calculate TTL until 11:59:59 PM (server timezone)
// ─────────────────────────────────────────────

function getSecondsUntilEndOfDay(): number {
  const now = new Date();

  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const diffMs = endOfDay.getTime() - now.getTime();

  // Minimum 60 seconds fallback (avoid negative TTL edge case)
  return Math.max(Math.floor(diffMs / 1000), 60);
}

// ─────────────────────────────────────────────
// GET
// ─────────────────────────────────────────────

export async function getCachedQuiz(
  exam: string,
  date: string
): Promise<Quiz | null> {
  const key = cacheKey(exam, date);

  const redis = getRedis();

  if (redis) {
    try {
      const cached = await redis.get<Quiz>(key);
      if (cached) return cached;
    } catch {
      // ignore Redis errors
    }
  }

  // Fallback to memory
  const local = memoryCache.get(key);
  if (local) return JSON.parse(local);

  return null;
}

// ─────────────────────────────────────────────
// SET
// ─────────────────────────────────────────────

export async function setCachedQuiz(
  exam: string,
  date: string,
  quiz: Quiz
): Promise<void> {
  const key = cacheKey(exam, date);
  const ttl = getSecondsUntilEndOfDay();

  const redis = getRedis();

  if (redis) {
    try {
      await redis.set(key, quiz, { ex: ttl });
    } catch {
      // ignore Redis errors
    }
  }

  // Also keep in-memory copy
  memoryCache.set(key, JSON.stringify(quiz));
}
