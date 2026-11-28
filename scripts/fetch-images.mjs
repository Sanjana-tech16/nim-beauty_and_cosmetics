// One-off asset pipeline: pulls the placeholder photography (Unsplash licence) and the
// supplied reference shots into public/img as optimised webp. Run: node scripts/fetch-images.mjs
import sharp from 'sharp'
import fs from 'node:fs/promises'

const remote = {
  'p-serum': '1781346325200-61cef7b29d76',
  'p-oil': '1781344116880-029945a42b75',
  'p-oil-2': '1608571423902-eed4a5ad8108',
  'p-balm': '1763503834047-ac85c4105c0b',
  'p-set': '1583209814683-c023dd293cc6',
  'p-set-2': '1785581778868-79100f7fe56c',
  'p-lipstick': '1773372238316-5f080152bcf1',
  'p-lip-smear': '1631214499500-2e34edcaccfe',
  'p-lip-trio': '1773372238338-f26460145162',
  'p-lip-2': '1625093742435-6fa192b6fb10',
  'p-palette': '1487412912498-0447578fcca8',
  'p-palette-2': '1583241800324-2b3b0683a1b2',
  'p-glowkit': '1596462502278-27bfdc403348',
  'p-parfum': '1622618991746-fe6004db3a47',
  'p-body': '1713768704571-6aeb0d0e5105',
  'p-body-2': '1671493235081-5842463637cd',
  'p-dropper': '1679394270597-e90694d70350',
  'f-light': '1551184451-76b762941ad6',
  'f-freckle': '1674932668403-33398b81c92f',
  'f-copper': '1672794776762-18dddc72982e',
  'f-auburn': '1603775020644-eb8decd79994',
  'f-gold': '1785088602176-468cf253fa5b',
  'f-porcelain': '1699206791200-414d95e68450',
  'f-glow': '1594465919760-441fe5908ab0',
  'f-lash': '1709477542149-f4e0e21d590b',
  'f-session': '1773688189414-7637b9b138e1',
  'f-calm': '1581182800629-7d90925ad072',
  'f-glass': '1555820585-c5ae44394b79',
  'f-mirror': '1775642548371-861fab6cea75',
  'f-bokeh': '1581182815808-b6eb627a8798',
  'f-drop': '1573461160327-b450ce3d8e7f',
  'f-facial': '1761718210089-ba3bb5ccb54f',
  'f-mask': '1761718209708-9ab9ba1c7252',
  's-arch': '1746723378067-83a345ff3160',
  's-shelf': '1676536162793-faa565d976d4',
  's-white': '1695527081827-fdbc4e77be9b',
  's-salon': '1626383137804-ff908d2753a2',
  't-smear': '1608068811588-3a67006b7489',
  't-gel': '1748543668687-624e058c367c',
  't-liquid': '1612416364638-753a3834455c',
  't-frost': '1581016327131-6cf17ab1f2c1',
  't-silk': '1749143930790-65db0ee6d222',
  't-cream': '1585945037805-5fd82c2e60b1',
  // extended catalogue (unbranded shots only)
  'n-moist': '1763503839418-2b45c3d7a3c3',
  'n-swatch': '1603401712778-ab0575182f12',
  'n-night': '1763503836825-97f5450d155a',
  'n-eye': '1768235146463-328c98e7234d',
  'n-hand': '1498843053639-170ff2122f35',
  'n-hyal': '1710410815589-dd83514104d0',
  'n-plates': '1748543668646-e81cda0890f3',
  'n-vitc': '1784294331171-6deaf6847268',
  'n-leaves': '1748543668676-ea8241cb3886',
  'n-baku': '1576426863848-c21f53c60b19',
  'n-mini': '1613803745799-ba6c10aace85',
  'n-bath': '1620916297397-a4a5402a3c6c',
  'n-red': '1626895872564-b691b6877b83',
  'n-gloss': '1758605456769-7f3d0939f623',
  'n-pans': '1533562389935-457b1ae48a39',
  'n-palette': '1596704017254-9b121068fb31',
  'n-brushes': '1516975080664-ed2fc6a32937',
  'n-noir': '1622866027662-14e3c5ee67e7',
}
const local = {
  'lume-jar': '../1795461783639.jpg.jpeg',
  'cream-ripple': '../1795461778795.jpg.jpeg',
  'rose': '../1795461998733.jpg.jpeg',
  'glass-jar': '../1795462068663.jpg.jpeg',
}
await fs.mkdir('public/img', { recursive: true })
const save = (buf, name) => sharp(buf).rotate().resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toFile(`public/img/${name}.webp`)
for (const [name, file] of Object.entries(local)) await save(await fs.readFile(file), name)
for (const [name, id] of Object.entries(remote)) {
  const r = await fetch(`https://images.unsplash.com/photo-${id}?w=1400&q=80&auto=format&fit=max`)
  if (!r.ok) { console.log('FAILED', name, r.status); continue }
  await save(Buffer.from(await r.arrayBuffer()), name)
}
console.log('done', (await fs.readdir('public/img')).length)
