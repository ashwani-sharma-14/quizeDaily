import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAttemptToken, getSessionUser, getToday } from "@/lib/auth";

interface SubmitBody {
  exam: string;
  answers: number[];
  questions: Array<{
    correctIndex: number;
    topic: string;
  }>;
  timeSpent: number;
}

export async function POST(req: NextRequest) {
  try {
    const body: SubmitBody = await req.json();
    const { exam, answers, questions, timeSpent } = body;

    if (!exam || !["JEE", "NEET", "SSC"].includes(exam)) {
      return NextResponse.json({ error: "Invalid exam" }, { status: 400 });
    }
    if (!answers || !questions || answers.length !== questions.length) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    const today = getToday();
    const user = await getSessionUser();
    const token = await getAttemptToken();

    // Check if already attempted (by userId OR token)
    const existing = await prisma.quizAttempt.findFirst({
      where: {
        OR: [
          ...(user ? [{ userId: user.id, exam, date: today }] : []),
          { attemptToken: token, exam, date: today },
        ],
      },
    });
    if (existing) {
      return NextResponse.json(
        {
          error: "Already attempted",
          attemptId: existing.id,
          scorePercentage: existing.scorePercentage,
        },
        { status: 409 },
      );
    }

    // Calculate results
    let correct = 0,
      wrong = 0,
      skipped = 0;
    const answerRecords: Array<{
      questionIndex: number;
      selectedIndex: number;
      isCorrect: boolean;
      topic: string;
    }> = [];

    answers.forEach((selected, i) => {
      const q = questions[i];
      const isCorrect = selected === q.correctIndex;
      if (selected === -1) {
        skipped++;
      } else if (isCorrect) {
        correct++;
      } else {
        wrong++;
      }
      answerRecords.push({
        questionIndex: i,
        selectedIndex: selected,
        isCorrect: selected !== -1 && isCorrect,
        topic: q.topic,
      });
    });

    const percentage = Math.round((correct / questions.length) * 100);

    const attempt = await prisma.quizAttempt.create({
      data: {
        userId: user?.id ?? null,
        attemptToken: token,
        exam,
        date: today,
        totalQuestions: questions.length,
        correctCount: correct,
        wrongCount: wrong,
        skippedCount: skipped,
        scorePercentage: percentage,
        timeTakenSeconds: timeSpent,
        answers: {
          create: answerRecords,
        },
      },
    });

    return NextResponse.json({
      attemptId: attempt.id,
      score: correct,
      total: questions.length,
      correct,
      incorrect: wrong,
      unanswered: skipped,
      percentage,
      timeSpent,
    });
  } catch (error) {
    console.error("Submit error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
