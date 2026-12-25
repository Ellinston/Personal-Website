import fs from "node:fs/promises"
import path from "node:path"
import process from "node:process"

const args = process.argv.slice(2)
const sourceArg = args.find((arg) => !arg.startsWith("--"))
const vaultPath = path.resolve(sourceArg || process.env.OBSIDIAN_VAULT_PATH || "")
const outputPath = path.join(process.cwd(), "content", "notes")

if (!sourceArg && !process.env.OBSIDIAN_VAULT_PATH) {
  console.error('请提供示例目录，例如 npm run sync:notes -- examples')
  process.exit(1)
}

function hasPublishFlag(source) {
  const frontmatter = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/)
  return frontmatter ? /^publish:\s*true\s*$/im.test(frontmatter[1]) : false
}

function makeSlug(relativePath) {
  return relativePath
    .replace(/\.md$/i, "")
    .split(path.sep)
    .join("--")
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}._-]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

async function walk(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue
    const fullPath = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...await walk(fullPath))
    else if (entry.isFile() && entry.name.endsWith(".md")) files.push(fullPath)
  }
  return files
}

await fs.access(vaultPath)
await fs.mkdir(outputPath, { recursive: true })

const sourceFiles = await walk(vaultPath)
let published = 0
for (const sourceFile of sourceFiles) {
  const source = await fs.readFile(sourceFile, "utf8")
  if (!hasPublishFlag(source)) continue
  const relativePath = path.relative(vaultPath, sourceFile)
  const slug = makeSlug(relativePath)
  if (!slug) continue
  await fs.writeFile(path.join(outputPath, `${slug}.md`), source, "utf8")
  published += 1
}

console.log("已同步", published, "篇公开笔记")
