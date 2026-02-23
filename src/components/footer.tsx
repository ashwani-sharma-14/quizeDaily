import { Separator } from "@/components/ui/separator";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t bg-muted/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">

        {/* Top Section */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-sm">

          {/* Brand */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-foreground">
              Daily Quizzes
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              AI-powered daily practice platform designed to help students
              prepare effectively for competitive exams like JEE, NEET, and SSC.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="font-medium text-foreground">Quick Links</h4>
            <div className="flex flex-col gap-2 text-muted-foreground">
              <Link href="/about" className="hover:text-foreground transition-colors">
                About Us
              </Link>
              <Link href="/privacy" className="hover:text-foreground transition-colors">
                Privacy Policy
              </Link>
              <Link href="/contact" className="hover:text-foreground transition-colors">
                Contact Us
              </Link>
            </div>
          </div>

          {/* Exams */}
          <div className="space-y-3">
            <h4 className="font-medium text-foreground">Exams</h4>
            <div className="flex flex-col gap-2 text-muted-foreground">
              <Link href="/quiz/jee" className="hover:text-foreground transition-colors">
                JEE
              </Link>
              <Link href="/quiz/neet" className="hover:text-foreground transition-colors">
                NEET
              </Link>
              <Link href="/quiz/ssc" className="hover:text-foreground transition-colors">
                SSC
              </Link>
            </div>
          </div>
        </div>

        {/* Divider */}
        <Separator className="my-8" />

        {/* Bottom Section */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-3">
          <p>
            © {new Date().getFullYear()} Daily Quizzes. All rights reserved.
          </p>

          <p>
            Built for serious aspirants.
          </p>
        </div>
      </div>
    </footer>
  );
}