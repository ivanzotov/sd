// Takes the pictures of the README from a finished document: node readme.mjs <result.html>
// Needs Chrome and the packages playwright-core and sharp, looked for in the folder in NODE_PATH.
import {createRequire} from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
const need = createRequire(path.join(process.env.NODE_PATH ?? process.cwd(), 'x.js')), {chromium} = need('playwright-core'), sharp = need('sharp')
const file = pathToFileURL(path.resolve(process.argv[2])).href, to = path.join(path.dirname(fileURLToPath(import.meta.url)), '../assets')

const browser = await chromium.launch({channel: 'chrome'})
/** Rounded corners, so that the picture stands well on a light and on a dark page. */
const round = async (png, width) => {
  const {height} = await sharp(png).resize(width).toBuffer({resolveWithObject: true}).then((x) => x.info)
  const shape = (more) => Buffer.from(`<svg width="${width}" height="${height}"><rect x=".75" y=".75" width="${width - 1.5}" height="${height - 1.5}" rx="14" ${more}/></svg>`)
  const cut = await sharp(png).resize(width).composite([{input: shape('fill="#fff"'), blend: 'dest-in'}]).png().toBuffer()
  return sharp(cut).composite([{input: shape('fill="none" stroke="#b9b4c2" stroke-width="1.5"')}])
}

// One picture for every question a reader has.
const pages = await browser.newPage({viewport: {width: 1536, height: 912}, deviceScaleFactor: 1.5})
for (const id of ['brief', 'steps', 'look', 'which', 'risks', 'work']) {
  await pages.goto(`${file}#s-${id}`)
  await pages.waitForTimeout(300)
  const box = await pages.locator(`#s-${id} section`).boundingBox()
  const picture = await round(await pages.screenshot({clip: box}), 1200)
  await picture.webp({quality: 86}).toFile(path.join(to, `page-${id}.webp`))
}

// All pages of both versions, so that one look tells how they differ.
const small = await browser.newPage({viewport: {width: 1536, height: 912}, deviceScaleFactor: .5})
for (const [name, columns, rows] of [['short', 4, 4], ['full', 6, 6]]) {
  await small.goto(file)
  const ids = await small.evaluate((v) => [...document.querySelectorAll(`[data-version="${v}"] .page`)].map((x) => x.id), name)
  const gap = name === 'short' ? 16 : 10, width = Math.floor((1200 - gap * (columns - 1)) / columns), height = Math.round(width * 9 / 16), tiles = []
  if (ids.length > columns * rows) throw new Error(`${name}: ${ids.length} pages do not fit into ${columns} by ${rows}`)
  for (const [i, id] of ids.entries()) {
    await small.goto(`${file}#${id}`)
    await small.waitForTimeout(60)
    const shape = (more) => Buffer.from(`<svg width="${width}" height="${height}"><rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="5" ${more}/></svg>`)
    const page = await sharp(await small.screenshot({clip: await small.locator(`#${id} section`).boundingBox()})).resize(width, height, {fit: 'fill', kernel: 'lanczos3'}).composite([{input: shape('fill="#fff"'), blend: 'dest-in'}]).png().toBuffer()
    tiles.push({input: await sharp(page).composite([{input: shape('fill="none" stroke="#b9b4c2"')}]).png().toBuffer(), left: i % columns * (width + gap), top: Math.floor(i / columns) * (height + gap)})
  }
  const lines = Math.ceil(ids.length / columns)
  await sharp({create: {width: 1200, height: lines * (height + gap) - gap, channels: 4, background: {r: 0, g: 0, b: 0, alpha: 0}}}).composite(tiles).webp({quality: 88}).toFile(path.join(to, `${name}.webp`))
  console.log(`${name}: ${ids.length} pages`)
}

await browser.close()
for (const f of fs.readdirSync(to)) console.log(f, Math.round(fs.statSync(path.join(to, f)).size / 1000) + ' KB')
