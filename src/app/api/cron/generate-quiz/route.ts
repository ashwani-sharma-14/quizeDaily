import { NextRequest, NextResponse } from "next/server";
import { ExamType } from "@/lib/types";
import { generateQuizWithAI } from "@/lib/quiz-generator";
import { setCachedQuiz } from "@/lib/cache";
import { getToday } from "@/lib/auth";
import { verifySignatureAppRouter } from "@upstash/qstash/nextjs";

export const maxDuration = 60; // Max allowed for Vercel Hobby plan

async function handler(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const exam = url.searchParams.get("exam") as ExamType;

    if (!exam || !["JEE", "NEET", "SSC"].includes(exam)) {
      return NextResponse.json({ error: "Invalid or missing exam parameter" }, { status: 400 });
    }

    const todayDate = getToday();
    console.log(`[QStash Cron] Starting AI Generation for ${exam}`);

    const quiz = await generateQuizWithAI(exam, todayDate);
    await setCachedQuiz(exam, todayDate, quiz);

    return NextResponse.json({
      success: true,
      exam,
      date: todayDate,
      message: `${exam} quiz successfully generated and cached.`,
    });
  } catch (error) {
    console.error(`[QStash Cron] Quiz generation failed:`, error);
    return NextResponse.json({ error: "Job failed" }, { status: 500 });
  }
}

export const POST = process.env.NODE_ENV === "development" ? handler : verifySignatureAppRouter(handler);
export const GET = process.env.NODE_ENV === "development" ? handler : verifySignatureAppRouter(handler);
