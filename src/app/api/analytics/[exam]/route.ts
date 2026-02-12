import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAttemptToken, getSessionUser, getToday } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ exam: string }> },
) {
  try {
    const { exam: examParam } = await params;
    const exam = examParam.toUpperCase();
    if (!["JEE", "NEET", "SSC"].includes(exam)) {
      return NextResponse.json({ error: "Invalid exam" }, { status: 400 });
    }

    const today = getToday();
    const user = await getSessionUser();
    const token = await getAttemptToken();

    // Today's stats (all users)
    const todayAttempts = await prisma.quizAttempt.findMany({
      where: { exam, date: today },
    });

    const totalToday = todayAttempts.length;
    const avgScore =
      totalToday > 0
        ? Math.round(
            todayAttempts.reduce((a, b) => a + b.scorePercentage, 0) /
              totalToday,
          )
        : 0;
    const avgTime =
      totalToday > 0
        ? Math.round(
            todayAttempts.reduce((a, b) => a + b.timeTakenSeconds, 0) /
              totalToday,
          )
        : 0;

    // Score distribution
    const distribution = {
      "0-20": 0,
      "20-40": 0,
      "40-60": 0,
      "60-80": 0,
      "80-100": 0,
    };
    for (const a of todayAttempts) {
      const s = a.scorePercentage;
      if (s <= 20) distribution["0-20"]++;
      else if (s <= 40) distribution["20-40"]++;
      else if (s <= 60) distribution["40-60"]++;
      else if (s <= 80) distribution["60-80"]++;
      else distribution["80-100"]++;
    }

    // User's position (by userId OR token)
    const myAttempt = await prisma.quizAttempt.findFirst({
      where: {
        OR: [
          ...(user ? [{ userId: user.id, exam, date: today }] : []),
          { attemptToken: token, exam, date: today },
        ],
      },
    });

    let percentile = null;
    if (myAttempt && totalToday > 0) {
      const betterCount = todayAttempts.filter(
        (a) =>
          a.scorePercentage > myAttempt.scorePercentage ||
          (a.scorePercentage === myAttempt.scorePercentage &&
            a.timeTakenSeconds < myAttempt.timeTakenSeconds),
      ).length;
      percentile = Math.round(
        ((totalToday - betterCount - 1) / totalToday) * 100,
      );
    }

    return NextResponse.json({
      exam,
      date: today,
      totalToday,
      avgScore,
      avgTime,
      distribution,
      myScore: myAttempt?.scorePercentage ?? null,
      percentile,
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
