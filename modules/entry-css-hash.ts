import { addVitePlugin, defineNuxtModule } from 'nuxt/kit'

/*
 * Makes client chunks that import the entry chunk change their file name when the entry CSS changes.
 *
 * Nuxt's `experimental.entryImportMap` rewrites imports of the entry chunk to `#entry`, so a chunk's hash
 * no longer depends on the entry's hash. Vite, however, writes the entry's CSS file name
 * (`entry.<hash>.css`) into the preload list (`__vite__mapDeps`) of those chunks in `generateBundle`,
 * after the hashes are final. A CSS-only change therefore changed the content of several `_nuxt/*.js`
 * files without changing their names, and `_nuxt` is served `immutable`: returning visitors kept the old
 * chunk, which points at a CSS file that no longer exists after the deploy.
 *
 * This plugin adds the entry's CSS file names (content hashed) to the hash of every chunk that imports the
 * entry, which is exactly the set of chunks that can carry that file name in their preload list.
 */
export default defineNuxtModule({
  meta: { name: 'entry-css-hash' },
  setup(_options, nuxt) {
    if (nuxt.options.dev) return

    interface ChunkWithCss {
      fileName: string
      name: string
      isEntry: boolean
      imports: string[]
      viteMetadata?: { importedCss: Set<string> }
    }

    let entry: ChunkWithCss | undefined

    addVitePlugin({
      name: 'moonlight:entry-css-hash',
      enforce: 'post',
      renderStart() {
        entry = undefined
      },
      renderChunk(_code, chunk) {
        const rendered = chunk as unknown as ChunkWithCss
        if (rendered.isEntry && rendered.name === 'entry') entry = rendered
        return null
      },
      augmentChunkHash(chunk) {
        const css = entry?.viteMetadata?.importedCss
        if (!entry || !css?.size || chunk.fileName === entry.fileName || !chunk.imports.includes(entry.fileName)) return
        return [...css].sort().join(',')
      }
    }, { server: false })
  }
})
