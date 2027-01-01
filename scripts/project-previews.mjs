import { mkdir, stat, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { developerProjects, screenshot } from '../src/developerProjects.ts'

// Build first-party thumbnails. Offline builds keep the illustrated covers.
const directory = 'src/generated/previews'
await mkdir(directory, { recursive: true })
const queue = [...developerProjects]
const deadline = AbortSignal.timeout(18000)
let ready = 0

async function prepare() {
  while (queue.length) {
    const project = queue.shift()
    const path = directory + '/' + project.id + '-' + project.image.split('/')[0] + '.webp'
    try {
      if (!(await stat(path).catch(() => null))?.size) {
        const response = await fetch(screenshot(project), {
          redirect: 'error',
          signal: AbortSignal.any([deadline, AbortSignal.timeout(6000)]),
        })
        if (!response.ok || !response.headers.get('content-type')?.startsWith('image/png'))
          throw new Error('Expected a PNG, HTTP ' + response.status)
        const preview = await sharp(Buffer.from(await response.arrayBuffer()), {
          limitInputPixels: 24000000,
        })
          .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 84 })
          .toBuffer()
        await writeFile(path, preview)
      }
      ready++
    } catch (error) {
      console.warn('Using cover for ' + project.id + ' — ' + error.message)
    }
  }
}

await Promise.all(Array.from({ length: 4 }, prepare))
console.log('Developer project previews ready', ready, 'of', developerProjects.length)
