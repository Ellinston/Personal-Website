import "server-only"

import fs from "node:fs/promises"
import path from "node:path"

export interface Post {
  id: string
  content: string
  image: string | null
  createdAt: string
}

const dataDirectory = path.join(process.cwd(), "data")
const postsFile = path.join(dataDirectory, "posts.json")
export const uploadDirectory = path.join(dataDirectory, "uploads")

export async function getPosts(): Promise<Post[]> {
  try {
    const source = await fs.readFile(postsFile, "utf8")
    return (JSON.parse(source) as Post[]).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  } catch {
    return []
  }
}

export async function addPost(post: Post): Promise<void> {
  await fs.mkdir(dataDirectory, { recursive: true })
  const posts = await getPosts()
  await fs.writeFile(postsFile, `${JSON.stringify([post, ...posts], null, 2)}\n`, "utf8")
}
