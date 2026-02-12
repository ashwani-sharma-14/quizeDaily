import { NextRequest, NextResponse } from "next/server";
import { ExamType } from "@/lib/types";
import { generateQuizWithAI } from "@/lib/quiz-generator";
import {
  getCachedQuiz,
  setCachedQuiz,
  acquireQuizLock,
  releaseQuizLock,
  waitForQuiz,
} from "@/lib/cache";
import { getToday } from "@/lib/auth";
export async function GET(req: NextRequest) {
  const exam = req.nextUrl.searchParams.get("exam") as ExamType | null;

  if (!exam || !["JEE", "NEET", "SSC"].includes(exam)) {
    return NextResponse.json({ error: "Invalid exam type" }, { status: 400 });
  }

  const today = getToday();

  const cachedQuiz = await getCachedQuiz(exam, today);
  if (cachedQuiz) {
    return NextResponse.json(cachedQuiz);
  }

  const lockAcquired = await acquireQuizLock(exam, today);

  if (lockAcquired) {
    try {
      const quiz = await generateQuizWithAI(exam, today);

      await setCachedQuiz(exam, today, quiz);

      return NextResponse.json(quiz);
    } catch (error) {
      console.error("Quiz generation failed:", error);

      return NextResponse.json(
        { error: "Quiz generation failed. Please try again shortly." },
        { status: 500 },
      );
    } finally {
      await releaseQuizLock(exam, today);
    }
  }
  const waitedQuiz = await waitForQuiz(exam, today);
  if (waitedQuiz) {
    return NextResponse.json(waitedQuiz);
  }

  return NextResponse.json(
    { error: "Quiz temporarily unavailable. Please retry." },
    { status: 503 },
  );
}
