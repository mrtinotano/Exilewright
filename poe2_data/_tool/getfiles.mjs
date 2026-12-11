// Usage: node getfiles.mjs <gameDir> <outDir> [--high] <path|@listfile> [...]   (pulls single files out of the bundles, e.g. .ot)
// --high: since 1.0 a texture's full size is apart from the main index: _.index.high.bin names the bundles (HighQ/...)
// that hold it, the main index only a small fallback or nothing
import { FileLoader } from 'pathofexile-dat/bundles.js'
import { decompressSliceInBundle, decompressedBundleSize } from './node_modules/pathofexile-dat/dist/bundles/bundle.js'
import { SteamBundleLoader, CachingBundleLoader } from './node_modules/pathofexile-dat/dist/cli/bundle-loaders.js'
import * as fs from 'fs/promises'
import * as path from 'path'

const [gameDir, outDir, ...rest] = process.argv.slice(2), high = rest[0] === '--high', args = high ? rest.slice(1) : rest
const paths = []
for (const a of args) {
  if (a.startsWith('@')) paths.push(...(await fs.readFile(a.slice(1), 'utf8')).split('\n').map(l => l.trim()).filter(Boolean))
  else paths.push(a)
}
const steam = new SteamBundleLoader(gameDir)
let loader
if (high) {   // that index has the bundles and the files, no directories after them (the library's reader expects those)
  const bin = await steam.fetchFile('_.index.high.bin'), idx = new Uint8Array(decompressedBundleSize(bin)); decompressSliceInBundle(bin, 0, idx)
  const r = new DataView(idx.buffer, idx.byteOffset, idx.byteLength); let o = 4
  for (let i = r.getInt32(0, true); i > 0; i--) o += 8 + r.getInt32(o, true)
  loader = new FileLoader(new CachingBundleLoader(steam), { bundlesInfo: idx.subarray(4, o), filesInfo: idx.subarray(o + 4, o + 4 + r.getInt32(o, true) * 20) })
} else loader = await FileLoader.create(new CachingBundleLoader(steam))
for (const p of paths) {
  const bin = await loader.tryGetFileContents(p)
  if (!bin) { console.log('missing', p); continue }
  const out = path.join(outDir, 'files', p.toLowerCase())
  await fs.mkdir(path.dirname(out), { recursive: true })
  await fs.writeFile(out, bin)
  console.log('ok', p, bin.length)
}
