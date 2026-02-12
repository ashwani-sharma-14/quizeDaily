import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAttemptToken, getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getSessionUser();
    const token = await getAttemptToken();

    // Build OR conditions: match by userId OR attemptToken
    const orConditions: Array<Record<string, unknown>> = [
      { attemptToken: token },
    ];
    if (user) {
      orConditions.push({ userId: user.id });
    }

    const attempts = await prisma.quizAttempt.findMany({
      where: { OR: orConditions },
      orderBy: { createdAt: "desc" },
    });

    if (attempts.length === 0) {
      return NextResponse.json({ hasData: false });
    }

    const totalAttempts = attempts.length;
    const scores = attempts.map((a) => a.scorePercentage);
    const avgScore = Math.round(
      scores.reduce((a, b) => a + b, 0) / totalAttempts,
    );
    const bestScore = Math.max(...scores);
    const avgTime = Math.round(
      attempts.reduce((a, b) => a + b.timeTakenSeconds, 0) / totalAttempts,
    );
    const totalCorrect = attempts.reduce((a, b) => a + b.correctCount, 0);
    const totalQuestions = attempts.reduce((a, b) => a + b.totalQuestions, 0);
    const accuracy =
      totalQuestions > 0
        ? Math.round((totalCorrect / totalQuestions) * 100)
        : 0;

    // Last 7 days performance
    const last7 = attempts.slice(0, 7).map((a) => ({
      date: a.date,
      exam: a.exam,
      score: a.scorePercentage,
      time: a.timeTakenSeconds,
    }));

    // Exam-wise stats
    const examStats: Record<
      string,
      { attempts: number; avgScore: number; bestScore: number }
    > = {};
    for (const a of attempts) {
      if (!examStats[a.exam]) {
        examStats[a.exam] = { attempts: 0, avgScore: 0, bestScore: 0 };
      }
      examStats[a.exam].attempts++;
      examStats[a.exam].avgScore += a.scorePercentage;
      examStats[a.exam].bestScore = Math.max(
        examStats[a.exam].bestScore,
        a.scorePercentage,
      );
    }
    for (const key of Object.keys(examStats)) {
      examStats[key].avgScore = Math.round(
        examStats[key].avgScore / examStats[key].attempts,
      );
    }

    const totalWrong = attempts.reduce((a, b) => a + b.wrongCount, 0);
    const totalSkipped = attempts.reduce((a, b) => a + b.skippedCount, 0);

    return NextResponse.json({
      hasData: true,
      totalAttempts,
      avgScore,
      bestScore,
      avgTime,
      accuracy,
      last7,
      examStats,
      breakdown: {
        correct: totalCorrect,
        wrong: totalWrong,
        skipped: totalSkipped,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
