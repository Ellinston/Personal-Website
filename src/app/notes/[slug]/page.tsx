import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import ReactMarkdown from "react-markdown"
import { getNote } from "@/lib/notes"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const note = await getNote((await params).slug)
  return note ? { title: note.title, description: note.description } : {}
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const note = await getNote((await params).slug)
  if (!note) notFound()

  return (
    <article className="article-shell">
      <Link href="/notes" className="article-back">← 返回全部笔记</Link>
      <header className="article-header">
        <p className="post-meta">{note.date || "未标日期"}</p>
        <h1>{note.title}</h1>
        {note.description && <p>{note.description}</p>}
        {note.tags.length > 0 && <div className="note-tags">{note.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
      </header>
      <div className="prose"><ReactMarkdown>{note.content}</ReactMarkdown></div>
    </article>
  )
}
