"use client";

import { signIn } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center mx-auto mb-3">
            <span className="text-white font-bold text-xl">Q</span>
          </div>
          <CardTitle className="text-2xl">Sign in to Daily Quizzes</CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Track your scores, compete on leaderboards, and see your progress
            over time.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            className="w-full h-12 text-base bg-white border border-border text-foreground hover:bg-slate-50"
            onClick={() => signIn("google", { callbackUrl: "/" })}
          >
            <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </Button>

          <div className="text-center space-y-2 pt-2">
            <p className="text-xs text-muted-foreground">
              You can also use Daily Quizzes without signing in.
            </p>
            <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
              <div className="bg-muted/50 rounded-lg p-2">
                <span className="text-lg">📊</span>
                <p className="mt-1">Track Progress</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-2">
                <span className="text-lg">🏆</span>
                <p className="mt-1">Leaderboards</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-2">
                <span className="text-lg">📈</span>
                <p className="mt-1">Score History</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
