import { GoogleGenAI } from "@google/genai";
import { Quiz, ExamType, Question } from "./types";

export async function generateQuizWithAI(
  exam: ExamType,
  date: string,
): Promise<Quiz> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not set");

  const ai = new GoogleGenAI({ apiKey });

  const dayOfWeek = new Date(date).getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  const questionCount = isWeekend ? 75 : 25;
  const durationMinutes = isWeekend ? 90 : 45;

  const EXAM_INTELLIGENCE: Record<ExamType, string> = {
    JEE: `
JEE MAIN STANDARD:
- Multi-step numerical solving.
- Physics: combine multiple concepts (e.g., rotation + energy).
- Math: algebraic manipulation, calculus reasoning, coordinate geometry depth.
- Chemistry: conceptual thermodynamics, equilibrium logic, reaction mechanisms.
- Avoid formula recall questions.
- No simple identity or definition-based questions.
`,

    NEET: `
NEET UG STANDARD:
- Biology must be concept-driven, not one-line memory recall.
- Use applied biological scenarios.
- Physics moderate calculation + concept clarity.
- Chemistry: reaction mechanism & equilibrium logic.
- Avoid direct factual memory-only questions.
`,

    SSC: `
SSC CGL STANDARD:
- Quantitative Aptitude multi-step arithmetic/algebra.
- Include DI-style logical interpretation.
- Reasoning must involve pattern detection & logic flow.
- GK must be contextual.
- Avoid extremely basic arithmetic.
`,
  };

  let allQuestions: Question[] = [];
  let attempts = 0;
  const MAX_ATTEMPTS = 5;

  while (allQuestions.length < questionCount && attempts < MAX_ATTEMPTS) {
    attempts++;
    const remaining = questionCount - allQuestions.length;
    console.log(`[QuizGen] Attempt ${attempts}: Requesting ${remaining} questions for ${exam}`);

    const prompt = `
You are a senior competitive exam paper setter in India.

Generate ${remaining} questions for a ${exam} test.

DATE: ${date}
DURATION: ${durationMinutes} minutes
TOTAL EXAM QUESTIONS: ${questionCount} (You need to generate ${remaining} questions now)

${EXAM_INTELLIGENCE[exam]}

GENERAL RULES:
- Match REAL ${exam} level.
- Avoid trivial textbook questions.
- Avoid one-step formula questions.
- If a question can be solved in under 20 seconds, it is too easy.
- Maintain difficulty mix:
  30% Moderate
  50% Difficult
  20% Very Challenging
- Distribute correctIndex evenly.

SUBJECT DISTRIBUTION:
${isWeekend
        ? "Distribute evenly across all subjects."
        : "Focus on one main subject but include 20% cross-topic integration."
      }

LANGUAGE REQUIREMENT:
- Generate BOTH English and Hindi simultaneously.
- Hindi must use correct academic terminology.
- Do NOT mix English inside Hindi.
- Both versions must have identical meaning.

IMPORTANT:
Return ONLY valid JSON.
No markdown.
No explanation.
No extra text.

Structure:

{
  "questions": [
    {
      "question": "Full English question",
      "questionHi": "पूरी हिंदी में वही प्रश्न",
      "options": [
        "Option A",
        "Option B",
        "Option C",
        "Option D"
      ],
      "optionsHi": [
        "विकल्प A",
        "विकल्प B",
        "विकल्प C",
        "विकल्प D"
      ],
      "correctIndex": 0,
      "topic": "Exact topic name"
    }
  ]
}

STRICT:
- Exactly ${remaining} questions Neither Less Nor More
- Exactly 4 options in both languages
- correctIndex between 0–3
- No duplicate questions (ensure they are entirely different from standard past questions)
`;

    try {
      const response = await ai.models.generateContent({
        model: "gemma-3-27b-it",
        contents: prompt,
      });

      const rawText = response.text?.trim() ?? "";
      let jsonStr = rawText;

      if (jsonStr.startsWith("```")) {
        jsonStr = jsonStr.replace(/^```(?:json)?\n?/, "").replace(/\n?```[^]*$/, "");
      }
      const startIdx = jsonStr.indexOf("{");
      const endIdx = jsonStr.lastIndexOf("}");
      if (startIdx !== -1 && endIdx !== -1) {
        jsonStr = jsonStr.substring(startIdx, endIdx + 1);
      }

      const parsed = JSON.parse(jsonStr);

      if (!parsed.questions || !Array.isArray(parsed.questions)) {
        console.warn(`[QuizGen] Attempt ${attempts}: Invalid JSON structure. Retrying...`);
        continue;
      }

      const validQuestions = parsed.questions.filter((q: any, i: number) => {
        try {
          if (!q.question || !q.questionHi) throw new Error("Missing bilingual question");
          if (!Array.isArray(q.options) || q.options.length !== 4) throw new Error("Invalid English options");
          if (!Array.isArray(q.optionsHi) || q.optionsHi.length !== 4) throw new Error("Invalid Hindi options");
          if (typeof q.correctIndex !== "number" || q.correctIndex < 0 || q.correctIndex > 3) throw new Error("Invalid correctIndex");
          if (!q.topic) q.topic = "General";
          return true;
        } catch (e: any) {
          console.warn(`[QuizGen] Dropping invalid question at index ${i}: ${e.message}`);
          return false;
        }
      });

      allQuestions = [...allQuestions, ...validQuestions];

      if (allQuestions.length > questionCount) {
        allQuestions = allQuestions.slice(0, questionCount);
      }

    } catch (error) {
      console.error(`[QuizGen] Attempt ${attempts} failed:`, error);
    }
  }

  if (allQuestions.length < questionCount) {
    throw new Error(`Failed to generate the exact number of questions. Got ${allQuestions.length}/${questionCount} after ${MAX_ATTEMPTS} attempts.`);
  }

  return {
    exam,
    date,
    meta: {
      durationMinutes,
      totalQuestions: questionCount,
      createdAt: new Date().toISOString(),
    },
    questions: allQuestions,
  };
}
