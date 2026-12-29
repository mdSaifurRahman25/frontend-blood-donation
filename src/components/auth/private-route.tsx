"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import type { UserRole } from "@/types";

interface PrivateRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

function SessionFallback() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-zinc-600">
      <Loader2 className="size-7 animate-spin text-rose-600" />
      <p className="text-sm font-medium">Verifying your session...</p>
    </div>
  );
}

function PrivateRouteInner({ children, allowedRoles }: PrivateRouteProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      const nextParam = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${nextParam}`);
      return;
    }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace("/dashboard");
    }
  }, [isLoading, user, allowedRoles, router, pathname]);

  if (isLoading) {
    return <SessionFallback />;
  }

  if (!user) {
    return null;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}

/**
 * Reload-safe private route wrapper compatible with Next.js 16 Cache Components.
 */
export function PrivateRoute({ children, allowedRoles }: PrivateRouteProps) {
  return (
    <Suspense fallback={<SessionFallback />}>
      <PrivateRouteInner allowedRoles={allowedRoles}>
        {children}
      </PrivateRouteInner>
    </Suspense>
  );
}
