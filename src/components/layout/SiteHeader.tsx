"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const navItems = [
  { href: "/", label: "首页" },
  { href: "/notes", label: "笔记" },
  { href: "/feed", label: "动态" },
  { href: "/about", label: "关于" },
]

export default function SiteHeader() {
  const pathname = usePathname()

  return (
    <header className="site-header">
      <div className="page-shell header-inner">
        <Link href="/" className="wordmark" aria-label="晨曦手记首页">
          <span>晨曦手记</span>
          <small>NOTES · MOMENTS</small>
        </Link>
        <nav className="top-nav" aria-label="主导航">
          {navItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
            return (
              <Link key={item.href} href={item.href} data-active={active}>
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
