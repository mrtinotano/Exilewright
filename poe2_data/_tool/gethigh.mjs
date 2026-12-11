// Usage: node gethigh.mjs <gameDir> <outDir> <path|@listfile> [...]   (getfiles.mjs for textures since 1.0)
// 1.0 keeps a texture's full size apart from the main index: _.index.high.bin names the bundles (Bundles2/HighQ/...)
// that hold it; the main index has only its small fallback (a 64 px .dds). Same library, that index read instead.
import { FileLoader } from 'pathofexile-dat/bundles.js'
import { decompressSliceInBundle, decompressedBundleSize } from './node_modules/pathofexile-dat/dist/bundles/bundle.js'
import { SteamBundleLoader, CachingBundleLoader } from './node_modules/pathofexile-dat/dist/cli/bundle-loaders.js'
import * as fs from 'fs/promises'
import * as path from 'path'

const [gameDir, outDir, ...args] = process.argv.slice(2)
const paths = []
for (const a of args) {
  if (a.startsWith('@')) paths.push(...(await fs.readFile(a.slice(1), 'utf8')).split('\n').map(l => l.trim()).filter(Boolean))
  else paths.push(a)
}
// that index has the bundles and the files, no directories after them (the library's reader expects those)
const steam = new SteamBundleLoader(gameDir), bin = await steam.fetchFile('_.index.high.bin')
const idx = new Uint8Array(decompressedBundleSize(bin)); decompressSliceInBundle(bin, 0, idx)
const r = new DataView(idx.buffer, idx.byteOffset, idx.byteLength)
let o = 4
for (let i = r.getInt32(0, true); i > 0; i--) o += 8 + r.getInt32(o, true)
const loader = new FileLoader(new CachingBundleLoader(steam), { bundlesInfo: idx.subarray(4, o), filesInfo: idx.subarray(o + 4, o + 4 + r.getInt32(o, true) * 20) })
for (const p of paths) {
  const bin = await loader.tryGetFileContents(p)
  if (!bin) { console.log('missing', p); continue }
  const out = path.join(outDir, 'files', p.toLowerCase())
  await fs.mkdir(path.dirname(out), { recursive: true })
  await fs.writeFile(out, bin)
  console.log('ok', p, bin.length)
}
