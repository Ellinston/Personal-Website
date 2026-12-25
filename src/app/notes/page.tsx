import type { Metadata } from "next"
import Link from "next/link"
import NotePublisher from "@/components/notes/NotePublisher"
import { getAllNotes } from "@/lib/notes"

export const metadata: Metadata = { title: "笔记" }
export const dynamic = "force-dynamic"

export default async function NotesPage() {
  const notes = await getAllNotes()

  return (
    <div className="page-shell">
      <header className="page-intro">
        <p className="eyebrow">OBSIDIAN NOTES</p>
        <h1>笔记与思考</h1>
        <p>这里收录了从 Obsidian 选出的笔记。</p>
      </header>
      <div className="notes-toolbar">
        <span className="post-meta">{notes.length} 篇公开笔记</span>
        <NotePublisher />
      </div>
      <section className="notes-grid">
        {notes.map((note) => (
          <Link href={`/notes/${note.slug}`} className="note-card" key={note.slug}>
            <time>{note.date || "未标日期"}</time>
            <h2>{note.title}</h2>
            <p>{note.description || "打开阅读全文"}</p>
            {note.tags.length > 0 && <div className="note-tags">{note.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
          </Link>
        ))}
        {notes.length === 0 && <div className="empty-state">暂无公开笔记。</div>}
      </section>
    </div>
  )
}
