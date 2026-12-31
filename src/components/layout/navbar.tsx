"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ChevronDown,
  Droplet,
  LayoutDashboard,
  LogOut,
  Menu,
  User as UserIcon,
  X,
} from "lucide-react";
import { useAuth } from "@/providers/auth-provider";

const PUBLIC_NAV_LINKS = [
  { label: "Home", href: "/#hero" },
  { label: "Emergency", href: "/emergency" },
  { label: "Requests", href: "/donation-requests" },
  { label: "Search Donors", href: "/search" },
  { label: "Clubs", href: "/partners" },
];

export function Navbar() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinks = user
    ? [...PUBLIC_NAV_LINKS, { label: "Funding", href: "/funding" }]
    : [...PUBLIC_NAV_LINKS, { label: "Contact", href: "/#contact" }];

  async function handleLogout() {
    setDropdownOpen(false);
    setMenuOpen(false);
    await logout();
    router.push("/");
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        scrolled
          ? "bg-white/75 backdrop-blur-md border-b border-zinc-200/70"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-4 md:px-12 lg:px-24 xl:px-32">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
            <Droplet className="size-4 fill-white/20" />
          </span>
          <span className="font-[family-name:var(--font-urbanist)] text-xl font-semibold tracking-tight text-zinc-800">
            BloodLink
          </span>
        </Link>

        <nav className="hidden items-center gap-10 md:flex">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-zinc-700 transition-colors hover:text-zinc-500"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isLoading ? (
            <div className="h-10 w-28 animate-pulse rounded-md bg-rose-100/70" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="inline-flex items-center gap-2.5 rounded-full border border-zinc-200 bg-white/90 py-1.5 pl-1.5 pr-3 text-sm font-medium text-zinc-700 transition-colors hover:border-rose-200 hover:bg-rose-50/40"
              >
                <span className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-rose-100 text-xs font-semibold text-rose-700">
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
                </span>
                <span className="max-w-[120px] truncate">{user.name}</span>
                <ChevronDown className="size-4 text-zinc-500" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5">
                  <div className="border-b border-zinc-100 px-3 py-2">
                    <p className="truncate text-sm font-medium text-zinc-800">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {user.email}
                    </p>
                    <span className="mt-1.5 inline-block rounded-full border border-rose-200 bg-[#fff1f2] px-2 py-0.5 text-[11px] font-medium capitalize text-rose-700">
                      {user.role} · {user.bloodGroup}
                    </span>
                  </div>
                  <Link
                    href="/dashboard"
                    onClick={() => setDropdownOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-700 hover:bg-slate-50"
                  >
                    <LayoutDashboard className="size-4 text-zinc-500" />
                    Dashboard
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-700 hover:bg-slate-50"
                  >
                    <UserIcon className="size-4 text-zinc-500" />
                    My Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-[#fff1f2]"
                  >
                    <LogOut className="size-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md border border-zinc-300 bg-white/80 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-slate-50"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-500"
              >
                Join as Donor
                <ArrowUpRight className="size-4" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex size-10 items-center justify-center rounded-md border border-zinc-200 bg-white/80 text-zinc-700 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-b border-zinc-200 bg-white/95 px-4 pb-5 pt-2 backdrop-blur-md md:hidden">
          <nav className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-2 py-2 text-sm font-medium text-zinc-700 hover:bg-rose-50"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {user ? (
            <div className="mt-4 space-y-2 border-t border-zinc-200 pt-4">
              <Link
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700"
              >
                <LayoutDashboard className="size-4" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-500"
              >
                <LogOut className="size-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-center text-sm font-medium text-zinc-700"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-500"
              >
                Join as Donor
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
