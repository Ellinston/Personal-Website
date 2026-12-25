"use client"

import { FormEvent, useEffect, useMemo, useState } from "react"
import { Heart, ImagePlus, LoaderCircle, Plus, X } from "lucide-react"
import type { Post } from "@/lib/posts"

function formatDate(value: string) {
  return new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value))
}

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [composerOpen, setComposerOpen] = useState(false)
  const [liked, setLiked] = useState<Set<string>>(new Set())

  useEffect(() => {
    let active = true
    fetch("/api/posts", { cache: "no-store" })
      .then((response) => response.json())
      .then((result) => { if (active) setPosts(result) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return (
    <div className="feed-shell">
      <header className="page-intro">
        <p className="eyebrow">MOMENTS</p>
        <h1>照片与近况</h1>
        <p>比长文章更轻一点：一张照片、几句话，记住最近真实发生的生活。</p>
      </header>

      <div className="feed-toolbar">
        <span className="post-meta">{posts.length} 条公开记录</span>
        <button className="primary-button" onClick={() => setComposerOpen(true)}><Plus size={15} className="inline mr-1" /> 发布近况</button>
      </div>

      <section className="post-stream" aria-live="polite">
        {loading && <div className="empty-state"><LoaderCircle className="inline animate-spin mr-2" size={17} />正在读取近况…</div>}
        {!loading && posts.length === 0 && <div className="empty-state">还没有动态，发布第一条照片或文字吧。</div>}
        {posts.map((post) => (
          <article className="feed-post" key={post.id}>
            <header className="post-head">
              <div className="post-author">
                <span aria-hidden="true">✳</span>
                <div><strong>记录员</strong><small>{formatDate(post.createdAt)}</small></div>
              </div>
              <span className="post-meta">PUBLIC</span>
            </header>
            <p className="post-text">{post.content}</p>
            {post.image && <PostImage src={post.image} />}
            <div className="post-actions">
              <button onClick={() => setLiked((current) => { const next = new Set(current); if (next.has(post.id)) next.delete(post.id); else next.add(post.id); return next })} className="quiet-link">
                <Heart size={15} fill={liked.has(post.id) ? "currentColor" : "none"} /> {liked.has(post.id) ? "已喜欢" : "喜欢"}
              </button>
            </div>
          </article>
        ))}
      </section>

      {composerOpen && <Composer onClose={() => setComposerOpen(false)} onPublished={(post) => { setPosts((current) => [post, ...current]); setComposerOpen(false) }} />}
    </div>
  )
}

function PostImage({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return <div className="post-image-unavailable">配图文件暂时无法读取</div>
  }

  return <img src={src} alt="动态配图" className="post-image" onError={() => setFailed(true)} />
}

function Composer({ onClose, onPublished }: { onClose: () => void; onPublished: (post: Post) => void }) {
  const [content, setContent] = useState("")
  const [key, setKey] = useState("")
  const [image, setImage] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const preview = useMemo(() => image ? URL.createObjectURL(image) : "", [image])

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError("")
    const form = new FormData()
    form.set("content", content)
    form.set("key", key)
    if (image) form.set("image", image)

    try {
      const response = await fetch("/api/posts", { method: "POST", body: form })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "发布失败")
      onPublished(result)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "发布失败")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="composer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <form className="composer" onSubmit={submit}>
        <header className="composer-head"><h2>发布一条近况</h2><button type="button" className="icon-button" onClick={onClose} aria-label="关闭"><X size={20} /></button></header>
        <textarea value={content} onChange={(event) => setContent(event.target.value)} maxLength={1200} required placeholder="这一刻，想记下什么？" />
        <label className="file-picker"><ImagePlus size={16} className="inline mr-2" />{image ? image.name : "选择一张图片（可选，最大 8 MB）"}<input hidden type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => setImage(event.target.files?.[0] || null)} /></label>
        {preview && <img src={preview} alt="待发布图片预览" className="image-preview" />}
        <input type="password" value={key} onChange={(event) => setKey(event.target.value)} required placeholder="管理员发布口令" autoComplete="current-password" />
        {error && <p className="form-error">{error}</p>}
        <footer className="composer-footer"><button type="button" className="secondary-button" onClick={onClose}>取消</button><button type="submit" className="primary-button" disabled={submitting || !content.trim() || !key}>{submitting ? "发布中…" : "发布"}</button></footer>
      </form>
    </div>
  )
}
