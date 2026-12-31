"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  Droplet,
  FileHeart,
  HeartHandshake,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { getPlatformRoleLabel } from "@/lib/roles";
import { useAuth } from "@/providers/auth-provider";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}

export function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const navItems: NavItem[] = [
    { label: "Dashboard Home", href: "/dashboard", icon: LayoutDashboard },
    { label: "My Profile", href: "/dashboard/profile", icon: UserIcon },
    {
      label: "Partner Clubs",
      href: "/dashboard/partner-groups",
      icon: Building2,
    },
  ];

  if (user.role === "donor") {
    navItems.push(
      {
        label: "My Donation Requests",
        href: "/dashboard/my-donation-requests",
        icon: FileHeart,
      },
      {
        label: "Create Request",
        href: "/dashboard/create-donation-request",
        icon: PlusCircle,
      }
    );
  }

  if (user.role === "volunteer") {
    navItems.push(
      {
        label: "All Blood Requests",
        href: "/dashboard/all-blood-donation-request",
        icon: HeartHandshake,
      },
      {
        label: "My Donation Requests",
        href: "/dashboard/my-donation-requests",
        icon: FileHeart,
      },
      {
        label: "Create Request",
        href: "/dashboard/create-donation-request",
        icon: PlusCircle,
      }
    );
  }

  if (user.role === "admin") {
    navItems.push(
      { label: "All Users", href: "/dashboard/all-users", icon: Users },
      {
        label: "All Blood Requests",
        href: "/dashboard/all-blood-donation-request",
        icon: HeartHandshake,
      },
      {
        label: "Create Request",
        href: "/dashboard/create-donation-request",
        icon: PlusCircle,
      }
    );
  }

  async function handleLogout() {
    setMobileOpen(false);
    await logout();
    router.push("/");
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
              <Droplet className="size-4 fill-white/20" />
            </span>
            <span className="font-[family-name:var(--font-urbanist)] text-xl font-semibold tracking-tight text-zinc-800">
              BloodLink
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1.5 text-zinc-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* User summary card */}
        <div className="mx-4 mt-5 rounded-xl border border-slate-200 bg-[#fff1f2]/60 p-3.5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-rose-600 text-xs font-semibold text-white">
              {user.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="size-full object-cover"
                />
              ) : (
                user.name.slice(0, 2).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-800">
                {user.name}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="rounded-full border border-rose-200 bg-white px-2 py-0.5 text-[11px] font-medium text-rose-700">
                  {getPlatformRoleLabel(user.role)}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${
                    user.status === "active"
                      ? "border-[#a4f4cf] bg-[#ecfdf5] text-[#009767]"
                      : "border-rose-200 bg-[#fff1f2] text-rose-700"
                  }`}
                >
                  {user.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        <nav className="mt-5 space-y-1 px-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-rose-600 text-white"
                    : "text-zinc-600 hover:bg-rose-50 hover:text-zinc-900"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-zinc-200 p-3 space-y-1">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-600 hover:bg-slate-100"
        >
          <Home className="size-4" />
          <span>Back to Home</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-[#fff1f2]"
        >
          <LogOut className="size-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile drawer trigger bar (dashboard has no top navbar) */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-3 lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-full bg-rose-600 text-white">
            <Droplet className="size-3.5 fill-white/20" />
          </span>
          <span className="font-[family-name:var(--font-urbanist)] text-lg font-semibold text-zinc-800">
            BloodLink
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-sm font-medium text-zinc-700"
          aria-label="Open dashboard menu"
        >
          <Menu className="size-4" />
          Menu
        </button>
      </div>

      {/* Desktop fixed sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-zinc-200 bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-zinc-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] bg-white">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
