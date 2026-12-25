import fs from "node:fs/promises"
import path from "node:path"
import { NextResponse } from "next/server"
import { uploadDirectory } from "@/lib/posts"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const mimeTypes: Record<string, string> = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif",
}

export async function GET(_request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return new NextResponse("Not found", { status: 404 })

  try {
    const file = await fs.readFile(path.join(uploadDirectory, filename))
    return new NextResponse(file, {
      headers: {
        "Content-Type": mimeTypes[path.extname(filename).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    })
  } catch {
    return new NextResponse("Not found", { status: 404 })
  }
}
