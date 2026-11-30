"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";

const navLinks = [
  { href: "/", label: "首页", icon: "🏠" },
  { href: "/courses", label: "课程", icon: "📚" },
  { href: "/community", label: "社区", icon: "💬" },
  { href: "/achievements", label: "成就", icon: "🏆" },
];

export function Navbar() {
  const { user } = useAuth();
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 border-b border-white/60 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🪐</span>
            <span className="text-lg font-extrabold tracking-tight">
              语星球
              <span className="ml-1.5 hidden rounded-md bg-gradient-to-r from-violet-500 to-pink-500 px-1.5 py-0.5 text-[10px] font-bold text-white sm:inline-block">
                LinguaGo
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive(l.href)
                    ? "bg-violet-100 text-violet-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-full border border-gray-200 bg-white py-1 pl-1 pr-3 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-pink-100 text-lg">
                  {user.avatar}
                </span>
                <span className="hidden max-w-[80px] truncate text-sm font-semibold sm:block">
                  {user.username}
                </span>
                <span className="flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">
                  ⚡ {user.xp}
                </span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="btn-gradient rounded-full px-4 py-2 text-sm font-bold"
              >
                登录 / 注册
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* 移动端底部导航 */}
      <nav className="fixed inset-x-0 bottom-0 z-50 flex border-t border-gray-100 bg-white/95 backdrop-blur-xl md:hidden">
        {[...navLinks, { href: "/dashboard", label: "我的", icon: "👤" }].map(
          (l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${
                isActive(l.href) ? "text-violet-600" : "text-gray-400"
              }`}
            >
              <span className="text-xl">{l.icon}</span>
              {l.label}
            </Link>
          )
        )}
      </nav>
    </>
  );
}
