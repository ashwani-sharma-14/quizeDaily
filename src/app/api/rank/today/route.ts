import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAttemptToken, getSessionUser, getToday } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const exam = req.nextUrl.searchParams.get("exam");
    if (!exam || !["JEE", "NEET", "SSC"].includes(exam)) {
      return NextResponse.json({ error: "Invalid exam" }, { status: 400 });
    }

    const today = getToday();
    const user = await getSessionUser();
    const token = await getAttemptToken();

    // Total participants today
    const totalParticipants = await prisma.quizAttempt.count({
      where: { exam, date: today },
    });

    // Get current user's attempt (by userId OR token)
    const myAttempt = await prisma.quizAttempt.findFirst({
      where: {
        OR: [
          ...(user ? [{ userId: user.id, exam, date: today }] : []),
          { attemptToken: token, exam, date: today },
        ],
      },
    });

    if (!myAttempt) {
      return NextResponse.json({
        totalParticipants,
        rank: null,
        percentile: null,
      });
    }

    // Calculate rank dynamically: count people with better score, or same score + less time
    const betterCount = await prisma.quizAttempt.count({
      where: {
        exam,
        date: today,
        OR: [
          { scorePercentage: { gt: myAttempt.scorePercentage } },
          {
            scorePercentage: myAttempt.scorePercentage,
            timeTakenSeconds: { lt: myAttempt.timeTakenSeconds },
          },
        ],
      },
    });

    const rank = betterCount + 1;
    const percentile =
      totalParticipants > 0
        ? Math.round(((totalParticipants - rank) / totalParticipants) * 100)
        : 0;

    return NextResponse.json({
      totalParticipants,
      rank,
      percentile,
      score: myAttempt.scorePercentage,
      timeTaken: myAttempt.timeTakenSeconds,
    });
  } catch (error) {
    console.error("Rank error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
