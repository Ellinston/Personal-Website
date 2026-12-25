"use client"

import { FormEvent, useState } from "react"
import { FilePlus2, X } from "lucide-react"
import { useRouter } from "next/navigation"

export default function NotePublisher() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [tags, setTags] = useState("")
  const [content, setContent] = useState("")
  const [key, setKey] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError("")

    try {
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, tags, content, key }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "发布失败")
      setOpen(false)
      router.push(`/notes/${result.slug}`)
      router.refresh()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "发布失败")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <button className="primary-button" onClick={() => setOpen(true)}>
        <FilePlus2 size={15} className="inline mr-1" /> 粘贴发布笔记
      </button>
      {open && (
        <div className="composer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false) }}>
          <form className="composer note-composer" onSubmit={submit}>
            <header className="composer-head">
              <div><h2>发布一篇笔记</h2><p>支持直接粘贴 Markdown 正文</p></div>
              <button type="button" className="icon-button" onClick={() => setOpen(false)} aria-label="关闭"><X size={20} /></button>
            </header>
            <input type="text" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required placeholder="笔记标题" />
            <input type="text" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={240} placeholder="一句话简介（可选）" />
            <input type="text" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="标签，用逗号分隔（可选）" />
            <textarea className="note-content-input" value={content} onChange={(event) => setContent(event.target.value)} maxLength={100000} required placeholder="# 从这里粘贴 Markdown 正文" />
            <input type="password" value={key} onChange={(event) => setKey(event.target.value)} required placeholder="管理员发布口令" autoComplete="current-password" />
            {error && <p className="form-error">{error}</p>}
            <footer className="composer-footer">
              <button type="button" className="secondary-button" onClick={() => setOpen(false)}>取消</button>
              <button type="submit" className="primary-button" disabled={submitting || !title.trim() || !content.trim() || !key}>{submitting ? "发布中…" : "发布笔记"}</button>
            </footer>
          </form>
        </div>
      )}
    </>
  )
}
