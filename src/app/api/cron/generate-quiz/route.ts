import { NextRequest, NextResponse } from "next/server";
import { ExamType } from "@/lib/types";
import { generateQuizWithAI } from "@/lib/quiz-generator";
import { setCachedQuiz } from "@/lib/cache";
import { getToday } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const exams: ExamType[] = ["JEE", "NEET", "SSC"];
  const todayDate = getToday();

  const results: Record<string, string> = {};

  for (const exam of exams) {
    const key = `${exam}:${todayDate}`;

    try {
      const quiz = await generateQuizWithAI(exam, todayDate);
      await setCachedQuiz(exam, todayDate, quiz);
      results[key] = "generated";
    } catch (error) {
      console.error(`Quiz generation failed for ${exam}`, error);
      results[key] = "failed";
    }

    // small delay to avoid hitting RPM limit
    await new Promise((res) => setTimeout(res, 800));
  }

  return NextResponse.json({
    success: true,
    date: todayDate,
    results,
  });
}

