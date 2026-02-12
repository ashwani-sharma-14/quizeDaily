import { generateQuizWithAI } from "../src/lib/quiz-generator";
import { config } from "dotenv";
import path from "path";

// Load .env from root
config({ path: path.resolve(__dirname, "../.env") });

async function main() {
  try {
    console.log("Generating JEE quiz...");
    const quiz = await generateQuizWithAI(
      "JEE",
      new Date().toISOString().split("T")[0],
    );

    console.log("Quiz generated successfully!");
    console.log(`Total questions: ${quiz.questions.length}`);

    const firstQ = quiz.questions[0];
    console.log("\nFirst Question Sample:");
    console.log("English:", firstQ.question);
    console.log("Hindi:", firstQ.questionHi);
    console.log("Options (En):", firstQ.options);
    console.log("Options (Hi):", firstQ.optionsHi);

    if (
      firstQ.questionHi &&
      firstQ.optionsHi &&
      firstQ.optionsHi.length === 4
    ) {
      console.log("\nSUCCESS: Bilingual content found.");
    } else {
      console.error("\nFAILURE: Missing Hindi content.");
    }
  } catch (error) {
    console.error("Error generating quiz:", error);
  }
}

main();
