import { GoogleGenAI } from "@google/genai";
import { Quiz, ExamType, Question } from "./types";

// ─────────────────────────────────────────────
// AI GENERATION (PRODUCTION LEVEL)
// ─────────────────────────────────────────────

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

  const prompt = `
You are a senior competitive exam paper setter in India.

Generate a FULL ${exam} test.

DATE: ${date}
DURATION: ${durationMinutes} minutes
TOTAL QUESTIONS: ${questionCount}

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
${
  isWeekend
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
- Exactly ${questionCount} questions
- Exactly 4 options in both languages
- correctIndex between 0–3
- No duplicate questions
`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  const rawText = response.text?.trim() ?? "";

  // Remove markdown fences if present
  let jsonStr = rawText;
  if (jsonStr.startsWith("```")) {
    jsonStr = jsonStr.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  }

  const parsed = JSON.parse(jsonStr);

  // ─────────────────────────────────────────────
  // VALIDATION LAYER (VERY IMPORTANT)
  // ─────────────────────────────────────────────

  if (!parsed.questions || !Array.isArray(parsed.questions)) {
    throw new Error("Invalid quiz structure");
  }

  if (parsed.questions.length !== questionCount) {
    throw new Error("Incorrect number of questions generated");
  }

  parsed.questions.forEach((q: Question, i: number) => {
    if (!q.question || !q.questionHi) {
      throw new Error(`Missing bilingual question at index ${i}`);
    }

    if (!Array.isArray(q.options) || q.options.length !== 4) {
      throw new Error(`Invalid English options at index ${i}`);
    }

    if (!Array.isArray(q.optionsHi) || q.optionsHi.length !== 4) {
      throw new Error(`Invalid Hindi options at index ${i}`);
    }

    if (
      typeof q.correctIndex !== "number" ||
      q.correctIndex < 0 ||
      q.correctIndex > 3
    ) {
      throw new Error(`Invalid correctIndex at ${i}`);
    }

    if (!q.topic) {
      q.topic = "General";
    }
  });

  return {
    exam,
    date,
    meta: {
      durationMinutes,
      totalQuestions: questionCount,
      createdAt: new Date().toISOString(),
    },
    questions: parsed.questions,
  };
}
