import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

const TOKEN_NAME = "daily_attempt_token";

// Get or create a persistent anonymous token for tracking attempts
export async function getAttemptToken(): Promise<string> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(TOKEN_NAME);
  if (existing) return existing.value;

  const token = uuidv4();
  cookieStore.set(TOKEN_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365, // 1 year
    path: "/",
  });
  return token;
}

// Get logged-in user or null
export async function getSessionUser() {
  const session = await getServerSession(authOptions);
  if (session?.user?.id) {
    return { id: session.user.id, name: session.user.name, email: session.user.email };
  }
  return null;
}

// Get today's date in IST (YYYY-MM-DD)
export function getToday(): string {
  const now = new Date();
  // IST = UTC + 5:30
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffset);
  return istDate.toISOString().split("T")[0];
}
