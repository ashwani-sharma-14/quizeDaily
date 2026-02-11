import { NextRequest, NextResponse } from "next/server";
import { ExamType } from "@/lib/types";
import { generateQuizWithAI, generateQuiz } from "@/lib/quiz-generator";
import { getCachedQuiz, setCachedQuiz } from "@/lib/cache";
import { getToday } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const exam = req.nextUrl.searchParams.get("exam") as ExamType | null;

  if (!exam || !["JEE", "NEET", "SSC"].includes(exam)) {
    return NextResponse.json({ error: "Invalid exam type" }, { status: 400 });
  }

  const today = getToday();

  // 1. Check Redis cache first
  let quiz = await getCachedQuiz(exam, today);
  if (quiz) {
    return NextResponse.json(quiz);
  }

  // 2. Cache miss (cron didn't run) — generate on-demand via Gemini
  try {
    quiz = await generateQuizWithAI(exam, today);
    await setCachedQuiz(exam, today, quiz);
    return NextResponse.json(quiz);
  } catch {
    // Gemini failed
  }

  // 3. Last resort — hardcoded fallback
  quiz = generateQuiz(exam, today);
  await setCachedQuiz(exam, today, quiz);
  return NextResponse.json(quiz);
}
