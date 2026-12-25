import crypto from "node:crypto"
import fs from "node:fs/promises"
import path from "node:path"
import { NextResponse } from "next/server"
import { validAdminKey } from "@/lib/admin"
import { addPost, getPosts, uploadDirectory } from "@/lib/posts"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const allowedImages: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
}

export async function GET() {
  return NextResponse.json(await getPosts(), { headers: { "Cache-Control": "no-store" } })
}

export async function POST(request: Request) {
  if (!process.env.ADMIN_PUBLISH_KEY) {
    return NextResponse.json({ error: "服务器尚未配置发布口令" }, { status: 503 })
  }

  const form = await request.formData()
  const content = String(form.get("content") || "").trim()
  const key = String(form.get("key") || "")
  const image = form.get("image")

  if (!validAdminKey(key)) return NextResponse.json({ error: "发布口令不正确" }, { status: 401 })
  if (!content || content.length > 1200) return NextResponse.json({ error: "文字需要在 1–1200 字之间" }, { status: 400 })

  let imageUrl: string | null = null
  if (image instanceof File && image.size > 0) {
    const extension = allowedImages[image.type]
    if (!extension) return NextResponse.json({ error: "仅支持 JPG、PNG、WebP 或 GIF 图片" }, { status: 400 })
    if (image.size > 8 * 1024 * 1024) return NextResponse.json({ error: "图片不能超过 8 MB" }, { status: 400 })

    await fs.mkdir(uploadDirectory, { recursive: true })
    const filename = `${Date.now()}-${crypto.randomUUID()}${extension}`
    await fs.writeFile(path.join(uploadDirectory, filename), Buffer.from(await image.arrayBuffer()))
    imageUrl = `/api/media/${filename}`
  }

  const post = {
    id: crypto.randomUUID(),
    content,
    image: imageUrl,
    createdAt: new Date().toISOString(),
  }
  await addPost(post)
  return NextResponse.json(post, { status: 201 })
}
