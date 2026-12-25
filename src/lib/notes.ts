import "server-only"

import fs from "node:fs/promises"
import path from "node:path"

export interface NoteMeta {
  slug: string
  title: string
  description: string
  date: string
  tags: string[]
}

export interface Note extends NoteMeta {
  content: string
}

const bundledNotesDirectory = path.join(process.cwd(), "content", "notes")
export const publishedNotesDirectory = path.join(process.cwd(), "data", "notes")
const noteDirectories = [bundledNotesDirectory, publishedNotesDirectory]

type FrontmatterValue = string | string[]

function parseFrontmatter(source: string) {
  if (!source.startsWith("---")) return { data: {} as Record<string, FrontmatterValue>, content: source }
  const end = source.indexOf("\n---", 3)
  if (end === -1) return { data: {} as Record<string, FrontmatterValue>, content: source }

  const data: Record<string, FrontmatterValue> = {}
  let activeListKey = ""
  for (const line of source.slice(4, end).split(/\r?\n/)) {
    const listItem = line.match(/^\s*-\s+(.+)$/)
    if (listItem && activeListKey) {
      const current = data[activeListKey]
      data[activeListKey] = [...(Array.isArray(current) ? current : []), listItem[1].trim().replace(/^['"]|['"]$/g, "")]
      continue
    }

    const separator = line.indexOf(":")
    if (separator === -1) continue
    const key = line.slice(0, separator).trim()
    const value = line.slice(separator + 1).trim().replace(/^['"]|['"]$/g, "")
    data[key] = value || []
    activeListKey = value ? "" : key
  }

  return { data, content: source.slice(end + 4).trim() }
}

function parseTags(value: FrontmatterValue = "") {
  if (Array.isArray(value)) return value.filter(Boolean)
  return value.replace(/^\[|\]$/g, "").split(",").map((tag) => tag.trim().replace(/^['"]|['"]$/g, "")).filter(Boolean)
}

async function readNoteFile(directory: string, filename: string): Promise<Note> {
  const source = await fs.readFile(path.join(directory, filename), "utf8")
  const { data, content } = parseFrontmatter(source)
  const slug = filename.replace(/\.md$/i, "")

  return {
    slug,
    title: typeof data.title === "string" ? data.title : content.match(/^#\s+(.+)$/m)?.[1] || slug,
    description: typeof data.description === "string" ? data.description : "",
    date: typeof data.date === "string" ? data.date : "",
    tags: parseTags(data.tags),
    content,
  }
}

export async function getAllNotes(): Promise<NoteMeta[]> {
  const notesBySlug = new Map<string, Note>()

  for (const directory of noteDirectories) {
    try {
      const files = (await fs.readdir(directory)).filter((file) => file.endsWith(".md"))
      const notes = await Promise.all(files.map((filename) => readNoteFile(directory, filename)))
      for (const note of notes) notesBySlug.set(note.slug, note)
    } catch {
      // A missing optional note directory is equivalent to an empty directory.
    }
  }

  return [...notesBySlug.values()]
    .map((note) => ({ slug: note.slug, title: note.title, description: note.description, date: note.date, tags: note.tags }))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
}

export async function getNote(slug: string): Promise<Note | null> {
  let decodedSlug: string
  try {
    decodedSlug = decodeURIComponent(slug)
  } catch {
    return null
  }

  if (!/^[\p{L}\p{N}._-]+$/u.test(decodedSlug)) return null

  for (const directory of [publishedNotesDirectory, bundledNotesDirectory]) {
    try {
      return await readNoteFile(directory, `${decodedSlug}.md`)
    } catch {
      // Try the next note source.
    }
  }

  return null
}
