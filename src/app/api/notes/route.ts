import crypto from "node:crypto"
import fs from "node:fs/promises"
import path from "node:path"
import { NextResponse } from "next/server"
import { validAdminKey } from "@/lib/admin"
import { publishedNotesDirectory } from "@/lib/notes"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function singleLine(value: unknown, maxLength: number) {
  return String(value || "").replace(/\r?\n/g, " ").trim().slice(0, maxLength)
}

function frontmatterValue(value: string) {
  return value.replace(/^['"]|['"]$/g, "")
}

export async function POST(request: Request) {
  if (!process.env.ADMIN_PUBLISH_KEY) {
    return NextResponse.json({ error: "服务器尚未配置发布口令" }, { status: 503 })
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return NextResponse.json({ error: "请求内容无效" }, { status: 400 })

  const input = body as Record<string, unknown>
  const key = String(input.key || "")
  const title = singleLine(input.title, 120)
  const description = singleLine(input.description, 240)
  const content = String(input.content || "").trim()
  const tags = String(input.tags || "")
    .split(/[,，]/)
    .map((tag) => singleLine(tag, 30))
    .filter(Boolean)
    .slice(0, 8)

  if (!validAdminKey(key)) return NextResponse.json({ error: "发布口令不正确" }, { status: 401 })
  if (!title) return NextResponse.json({ error: "请填写笔记标题" }, { status: 400 })
  if (!content || content.length > 100_000) {
    return NextResponse.json({ error: "正文需要在 1–100000 字之间" }, { status: 400 })
  }

  const slug = `note-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`
  const date = new Date().toISOString().slice(0, 10)
  const frontmatter = [
    "---",
    "publish: true",
    `title: ${frontmatterValue(title)}`,
    `description: ${frontmatterValue(description)}`,
    `date: ${date}`,
    "tags:",
    ...tags.map((tag) => `  - ${frontmatterValue(tag)}`),
    "---",
  ].join("\n")

  await fs.mkdir(publishedNotesDirectory, { recursive: true })
  await fs.writeFile(path.join(publishedNotesDirectory, `${slug}.md`), `${frontmatter}\n\n${content}\n`, "utf8")

  return NextResponse.json({ slug, title, description, date, tags }, { status: 201 })
}
