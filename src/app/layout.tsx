import type { Metadata } from "next"
import SiteHeader from "@/components/layout/SiteHeader"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "晨曦手记 · 照片、笔记与日常",
    template: "%s · 晨曦手记",
  },
  description: "Obsidian 笔记、照片动态与生活记录。",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <footer className="site-footer page-shell">
          <p>© {new Date().getFullYear()} 晨曦手记</p>
          <p>把学习、生活与偶然遇见的光，认真留在这里。</p>
        </footer>
      </body>
    </html>
  )
}
