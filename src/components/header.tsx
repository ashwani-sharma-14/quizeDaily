import Link from "next/link";
// import { AdSlot } from "./ad-slot";
import { UserMenu } from "./user-menu";

export function Header() {
  return (
    <header className="border-b border-border bg-white">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">Q</span>
          </div>
          <span className="font-semibold text-lg text-foreground">
            Daily Quizzes
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Home
          </Link>
          <Link
            href="/blogs"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Blogs
          </Link>
          <Link
            href="/dashboard"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Dashboard
          </Link>
          <UserMenu />
        </nav>
      </div>
      {/* <AdSlot slot="header" /> */}
    </header>
  );
}
