"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";

function AuthCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginWithToken } = useAuth();

  useEffect(() => {
    const token = searchParams.get("token");
    const nextUrl = searchParams.get("next");

    if (!token) {
      router.replace("/login?error=Authentication+failed");
      return;
    }

    void loginWithToken(token).then(() => {
      router.replace(
        nextUrl && nextUrl.startsWith("/") ? nextUrl : "/dashboard"
      );
    });
  }, [searchParams, loginWithToken, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white text-zinc-600">
      <Loader2 className="size-8 animate-spin text-rose-600" />
      <p className="text-sm font-medium">Completing Google sign-in...</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <Loader2 className="size-8 animate-spin text-rose-600" />
        </div>
      }
    >
      <AuthCallbackInner />
    </Suspense>
  );
}
