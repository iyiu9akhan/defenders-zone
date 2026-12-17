import fs from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const ROOT = process.cwd()
const TARGET_DIRS = [
  { dir: path.join(ROOT, "public", "products"), maxWidth: 1000, maxTargetBytes: 120 * 1024, kind: "product" },
  { dir: path.join(ROOT, "public", "banners"), maxWidth: null, maxTargetBytes: null, kind: "banner" },
]
const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg"])

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await walk(full)))
    } else if (entry.isFile()) {
      files.push(full)
    }
  }
  return files
}

function toWebUrl(filePath) {
  const rel = path.relative(path.join(ROOT, "public"), filePath)
  return "/" + rel.split(path.sep).join("/")
}

async function convertFile(filePath, { maxWidth, maxTargetBytes }) {
  const parsed = path.parse(filePath)
  const outPath = path.join(parsed.dir, `${parsed.name}.webp`)

  let quality = 80
  let buffer

  // Try quality 80 first, stepping down slightly for products if still above ~120 KB
  while (true) {
    let pipeline = sharp(filePath).rotate()
    if (maxWidth) {
      pipeline = pipeline.resize({ width: maxWidth, withoutEnlargement: true })
    }
    buffer = await pipeline.webp({ quality, effort: 5 }).toBuffer()
    if (!maxTargetBytes || buffer.length <= maxTargetBytes || quality <= 60) {
      break
    }
    quality -= 5
  }

  await fs.writeFile(outPath, buffer)
  return { outPath, size: buffer.length, quality }
}

async function main() {
  const productMappings = []
  const bannerMappings = []

  for (const target of TARGET_DIRS) {
    const files = await walk(target.dir)
    const convertible = files.filter((f) =>
      IMAGE_EXTENSIONS.has(path.extname(f).toLowerCase())
    )

    let beforeBytes = 0
    let afterBytes = 0
    let largest = { file: "", size: 0 }

    for (const file of convertible.sort()) {
      const stat = await fs.stat(file)
      beforeBytes += stat.size
      const { outPath, size, quality } = await convertFile(file, target)
      afterBytes += size
      if (size > largest.size) {
        largest = { file: toWebUrl(outPath), size }
      }
      const mapping = `${toWebUrl(file)} -> ${toWebUrl(outPath)} (${(stat.size / 1024).toFixed(1)} KB -> ${(size / 1024).toFixed(1)} KB, q=${quality})`
      if (target.kind === "product") {
        productMappings.push(mapping)
      } else {
        bannerMappings.push(mapping)
      }
    }

    // Include untouched files (e.g. .svg) in total directory size
    const untouched = files.filter(
      (f) => !IMAGE_EXTENSIONS.has(path.extname(f).toLowerCase()) && path.extname(f).toLowerCase() !== ".webp"
    )
    let untouchedBytes = 0
    for (const file of untouched) {
      const stat = await fs.stat(file)
      untouchedBytes += stat.size
    }

    console.log(`\n=== ${target.kind.toUpperCase()} SUMMARY ===`)
    console.log(`Converted files: ${convertible.length}`)
    console.log(`Before (originals): ${(beforeBytes / (1024 * 1024)).toFixed(2)} MB (${beforeBytes} bytes)`)
    console.log(`After (webp + untouched): ${((afterBytes + untouchedBytes) / (1024 * 1024)).toFixed(2)} MB (${afterBytes + untouchedBytes} bytes)`)
    console.log(`Largest webp: ${largest.file} (${(largest.size / 1024).toFixed(1)} KB)`)
  }

  console.log("\n=== PRODUCT MAPPINGS ===")
  for (const m of productMappings) console.log(m)

  console.log("\n=== BANNER MAPPINGS ===")
  for (const m of bannerMappings) console.log(m)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
