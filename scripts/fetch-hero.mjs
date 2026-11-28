// Hero photography (Unsplash licence): serum & gel swatches on champagne, 7616×4352 original.
// Exports a 2× retina desktop size and a lighter mobile size. Run: node scripts/fetch-hero.mjs
import sharp from 'sharp'

const ID = '1748543668643-1ada33167539'
const src = Buffer.from(await (await fetch(`https://images.unsplash.com/photo-${ID}?w=3200&q=90&auto=format`)).arrayBuffer())
const meta = await sharp(src).metadata()
await sharp(src).resize({ width: 2880 }).webp({ quality: 84, smartSubsample: true }).toFile('public/img/hero-2880.webp')
await sharp(src).resize({ width: 1600 }).webp({ quality: 82, smartSubsample: true }).toFile('public/img/hero-1600.webp')
console.log('source', meta.width, 'x', meta.height)
