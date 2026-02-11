import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAttemptToken, getSessionUser, getToday } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const exam = req.nextUrl.searchParams.get("exam");
    const user = await getSessionUser();
    const token = await getAttemptToken();
    const today = getToday();

    // Build where clause: match by userId OR attemptToken
    const orConditions: Array<Record<string, unknown>> = [
      { attemptToken: token },
    ];
    if (user) {
      orConditions.push({ userId: user.id });
    }

    const where: Record<string, unknown> = { OR: orConditions };
    if (exam) where.exam = exam;

    const attempt = await prisma.quizAttempt.findFirst({
      where,
      orderBy: { createdAt: "desc" },
      include: { answers: true },
    });

    if (!attempt) {
      return NextResponse.json({ found: false });
    }

    // Check if attempted today for this exam
    let attemptedToday = false;
    if (exam) {
      const todayAttempt = await prisma.quizAttempt.findFirst({
        where: {
          OR: orConditions,
          exam,
          date: today,
        },
      });
      attemptedToday = !!todayAttempt;
    }

    return NextResponse.json({
      found: true,
      attemptedToday,
      attempt: {
        id: attempt.id,
        exam: attempt.exam,
        date: attempt.date,
        totalQuestions: attempt.totalQuestions,
        correctCount: attempt.correctCount,
        wrongCount: attempt.wrongCount,
        skippedCount: attempt.skippedCount,
        scorePercentage: attempt.scorePercentage,
        timeTakenSeconds: attempt.timeTakenSeconds,
        answers: attempt.answers,
      },
    });
  } catch (error) {
    console.error("Latest attempt error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
