"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "首页" },
  { href: "/invoices", label: "发票列表" },
  { href: "/invoices/new", label: "上传发票" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold text-orange-600">
          <span className="text-xl">🍠</span>
          <span>红薯发票管家</span>
        </Link>
        <nav className="flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm transition-colors",
                pathname === link.href
                  ? "font-medium text-orange-600"
                  : "text-gray-600 hover:text-orange-600"
              )}
            >
              {link.label}
            </Link>
          ))}
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-400">
            报销管理（即将上线）
          </span>
        </nav>
      </div>
    </header>
  );
}
