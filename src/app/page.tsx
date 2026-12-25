import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { getAllNotes } from "@/lib/notes"

// Notes are filesystem content and may be synchronized while the server is running.
export const dynamic = "force-dynamic"

const moments = [
  { src: "linear-gradient(135deg, #846849, #b97956)", title: "去往更远的地方", meta: "日常 · 行走" },
  { src: "linear-gradient(135deg, #315566, #658c9a)", title: "蓝色的安静时刻", meta: "影像 · 收藏" },
  { src: "linear-gradient(135deg, #5e6050, #a1997b)", title: "城市经过窗边", meta: "观察 · 城市" },
]

export default async function Home() {
  const notes = (await getAllNotes()).slice(0, 3)

  return (
    <>
      <section className="home-hero page-shell">
        <div className="hero-glow hero-glow-a" />
        <div className="hero-glow hero-glow-b" />
        <p className="eyebrow">THOUGHTS · PHOTOS · EVERYDAY LIFE</p>
        <h1>把正在成为的自己，<br />写进日常里。</h1>
        <p className="hero-copy">
          这里用一篇虚构的笔记演示，怎样从一整个文件夹里只挑出愿意分享的内容。
        </p>
        <div className="hero-actions">
          <Link href="/notes" className="text-link">阅读笔记 <ArrowUpRight size={16} /></Link>
          <Link href="/feed" className="quiet-link">看看近况</Link>
        </div>
        <span className="hero-index">NOTES · DEMO</span>
      </section>

      <section className="content-section page-shell">
        <header className="section-heading">
          <div><p className="eyebrow">SELECTED MOMENTS</p><h2>此刻，生活的切片</h2></div>
          <Link href="/feed" className="quiet-link">全部动态 →</Link>
        </header>
        <div className="moment-grid">
          {moments.map((moment, index) => (
            <Link href="/feed" className={`moment-card moment-${index + 1}`} key={moment.src}>
              <div style={{ position: "absolute", inset: 0, background: moment.src }} />
              <span className="moment-overlay" />
              <span className="moment-caption"><small>{moment.meta}</small><strong>{moment.title}</strong></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="content-section page-shell latest-notes">
        <header className="section-heading">
          <div><p className="eyebrow">FROM OBSIDIAN</p><h2>最近写下的笔记</h2></div>
          <Link href="/notes" className="quiet-link">进入笔记库 →</Link>
        </header>
        <div className="note-list">
          {notes.length > 0 ? notes.map((note) => (
            <Link href={`/notes/${note.slug}`} className="note-row" key={note.slug}>
              <time>{note.date || "未标日期"}</time>
              <div><h3>{note.title}</h3><p>{note.description || "一篇从 Obsidian 同步来的笔记。"}</p></div>
              <span>→</span>
            </Link>
          )) : (
            <div className="empty-state">还没有公开笔记。运行 <code>{'npm run sync:notes -- "你的 Vault 路径"'}</code> 即可同步。</div>
          )}
        </div>
      </section>
    </>
  )
}
