import { Separator } from "@/components/ui/separator";

export function Footer() {
  return (
    <footer className="mt-12 pb-16 md:pb-4">
      <Separator />
      <div className="max-w-5xl mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} QuizDaily. AI-powered exam prep.</p>
        <p className="mt-1">
          Daily quizzes for JEE, NEET & SSC aspirants.
        </p>
      </div>
    </footer>
  );
}
