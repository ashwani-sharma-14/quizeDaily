import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAttemptToken, getSessionUser, getToday } from "@/lib/auth";

// Check if user already attempted today's quiz for a given exam
export async function GET(req: NextRequest) {
  try {
    const exam = req.nextUrl.searchParams.get("exam");
    if (!exam || !["JEE", "NEET", "SSC"].includes(exam)) {
      return NextResponse.json({ error: "Invalid exam" }, { status: 400 });
    }

    const today = getToday();
    const user = await getSessionUser();
    const token = await getAttemptToken();

    // Check by userId OR attemptToken
    const attempt = await prisma.quizAttempt.findFirst({
      where: {
        OR: [
          ...(user ? [{ userId: user.id, exam, date: today }] : []),
          { attemptToken: token, exam, date: today },
        ],
      },
    });

    if (attempt) {
      return NextResponse.json({
        attempted: true,
        attemptId: attempt.id,
        scorePercentage: attempt.scorePercentage,
        timeTakenSeconds: attempt.timeTakenSeconds,
        correctCount: attempt.correctCount,
        totalQuestions: attempt.totalQuestions,
      });
    }

    return NextResponse.json({ attempted: false });
  } catch (error) {
    console.error("Check attempt error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
