import type { ReactNode } from "react";
import { PrivateRoute } from "@/components/auth/private-route";
import { DashboardMotionShell } from "@/components/dashboard/motion-shell";
import { DashboardSidebar } from "@/components/dashboard/sidebar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <PrivateRoute>
      <div className="min-h-screen bg-slate-50/60 lg:flex">
        <DashboardSidebar />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <DashboardMotionShell>{children}</DashboardMotionShell>
        </main>
      </div>
    </PrivateRoute>
  );
}
