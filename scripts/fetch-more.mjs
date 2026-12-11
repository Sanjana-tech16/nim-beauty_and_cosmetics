// Extra catalogue photography (Unsplash licence, unbranded packaging only).
// Run from the project root: node scripts/fetch-more.mjs
import sharp from 'sharp'

const remote = {
  'x-cleanser': '1623143445418-40c192fa3d11',
  'x-texture': '1748543668751-902d6461890d',
  'x-spf': '1712168044214-f5a272c23a5b',
  'x-tube': '1638609927252-9982beed7af8',
  'x-dropper': '1707539160277-e39464517645',
  'x-oil': '1741896135512-084b251887f7',
  'x-blush': '1503236823255-94609f598e71',
  'x-pigment': '1560130055-e3306e04884b',
  'x-powder': '1701271482230-5ecaec3cd3e1',
  'x-swatch': '1716287384717-972e03bf4179',
  'x-brushes': '1725792828216-20c2bdcc501c',
  'x-mascara': '1758738880203-8968fb4eda82',
  'x-mist': '1689699544816-05b02ea9ee0b',
  'x-candle': '1612179543058-ab74d388e0ce',
  'x-candle-2': '1750919753634-f89bdf1bae79',
  'x-candle-3': '1605651202774-7d573fd3f12d',
  'x-candles': '1636714560735-9f84a7c06d16',
  'x-butter': '1765964492963-b0aa8c172431',
  'x-jars': '1673922832855-98036363e570',
  'x-lotion': '1597931752949-98c74b5b159f',
  'x-giftbox': '1778665654058-dcd700142738',
}
for (const [name, id] of Object.entries(remote)) {
  const r = await fetch(`https://images.unsplash.com/photo-${id}?w=1400&q=80&auto=format&fit=max`)
  if (!r.ok) { console.log('FAILED', name, r.status); continue }
  await sharp(Buffer.from(await r.arrayBuffer())).rotate()
    .resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78 }).toFile(`public/img/${name}.webp`)
  console.log('ok', name)
}
