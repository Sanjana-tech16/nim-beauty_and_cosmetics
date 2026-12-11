// All copy, prices, names, reviews and figures below are placeholder content for the demo.
export const BRAND = 'LUMÈ'
export const CONTACT = {
  email: 'support@nexinfinitymeta.ai',
  phone: '+91 96004 59889',
  phoneHref: 'tel:+919600459889',
}
export const img = (name: string) => `${import.meta.env.BASE_URL}img/${name}.webp`

export type Category = 'Skincare' | 'Makeup' | 'Fragrance' | 'Body' | 'Sets'
export interface Product {
  id: string
  name: string
  category: Category
  kind: string
  price: number
  compareAt?: number
  rating: number
  reviews: number
  badge?: string
  img: string
  img2: string
  size: string
  short: string
  description: string
  notes: string[]
  howTo: string
  shades?: { name: string; hex: string }[]
  bestseller?: boolean
}

export const products: Product[] = [
  {
    id: 'cloud-peptide-cream', name: 'Cloud Peptide Cream', category: 'Skincare', kind: 'Moisturiser', price: 68, rating: 4.9, reviews: 2841,
    badge: 'Icon', img: 'lume-jar', img2: 'cream-ripple', size: '50 ml', bestseller: true,
    short: 'A whipped, weightless cream that melts in like a second skin.',
    description: 'Our signature moisturiser. A cloud-soft whip of peptides and rose water that cushions skin through the day and leaves a quiet, lit-from-within finish.',
    notes: ['Peptide complex', 'Damask rose water', 'Squalane', 'Ceramide NP'],
    howTo: 'Warm a pearl-sized amount between fingertips. Press into face and neck, morning and night, as the last step of your ritual.',
  },
  {
    id: 'rose-dew-serum', name: 'Rose Dew Serum', category: 'Skincare', kind: 'Serum', price: 84, rating: 4.8, reviews: 1932,
    badge: 'New', img: 'p-serum', img2: 'f-drop', size: '30 ml', bestseller: true,
    short: 'A dewy, golden serum for bounce and brightness.',
    description: 'A silky concentrate that sinks in on contact. Layer it under cream for the kind of glow that looks like a full night of sleep.',
    notes: ['Niacinamide', 'Rosehip extract', 'Hyaluronic acid', 'Vitamin C ester'],
    howTo: 'Smooth two to three drops over clean skin before moisturiser. Follow with SPF in the morning.',
  },
  {
    id: 'midnight-renewal-oil', name: 'Midnight Renewal Oil', category: 'Skincare', kind: 'Face oil', price: 76, rating: 4.7, reviews: 1104,
    img: 'p-oil', img2: 'p-oil-2', size: '30 ml', bestseller: true,
    short: 'An overnight botanical oil for supple mornings.',
    description: 'Nine cold-pressed oils in an amber glass dropper. Massage in before bed and wake to skin that feels rested, even when you are not.',
    notes: ['Bakuchiol', 'Evening primrose', 'Jojoba', 'Vitamin E'],
    howTo: 'Press three drops into skin as the final evening step, or blend one drop into your night cream.',
  },
  {
    id: 'velvet-petal-balm', name: 'Velvet Petal Cleansing Balm', category: 'Skincare', kind: 'Cleanser', price: 42, rating: 4.8, reviews: 3210,
    img: 'p-balm', img2: 't-smear', size: '100 ml',
    short: 'A balm-to-milk cleanser that dissolves the day.',
    description: 'A sorbet-textured balm that melts makeup and SPF, then rinses away as a soft milk. No tightness, no residue.',
    notes: ['Oat kernel oil', 'Rose wax', 'Shea butter', 'Chamomile'],
    howTo: 'Massage a small scoop over dry skin. Add warm water to emulsify, then rinse or remove with a damp cloth.',
  },
  {
    id: 'glass-skin-essence', name: 'Glass Skin Essence', category: 'Skincare', kind: 'Essence', price: 58, rating: 4.6, reviews: 874,
    badge: 'Limited', img: 'glass-jar', img2: 't-gel', size: '75 ml',
    short: 'A cooling water-gel for a clear, reflective finish.',
    description: 'A translucent gel-essence that drenches skin in lightweight moisture. The first layer of every glass-skin ritual.',
    notes: ['Birch sap', 'Polyglutamic acid', 'Panthenol', 'Green tea'],
    howTo: 'Pat a coin-sized amount into damp skin after cleansing. Layer twice on dry days.',
  },
  {
    id: 'satin-bloom-lipstick', name: 'Matte Lipstick', category: 'Makeup', kind: 'Lip colour', price: 34, rating: 4.9, reviews: 4120,
    badge: 'Bestseller', img: 'p-lipstick', img2: 'p-lip-smear', size: '3.5 g', bestseller: true,
    short: 'One-swipe matte colour with a balm-soft glide.',
    description: 'Rich pigment in a soft, velvet-matte finish. Housed in a weighted, brushed-metal case that closes with a quiet click.',
    notes: ['Rose wax', 'Jojoba esters', 'Vitamin E'],
    howTo: 'Apply straight from the bullet, starting at the centre of the lips. Blot once for a soft stain.',
    shades: [
      { name: 'Bare Petal', hex: '#D9958A' }, { name: 'Rosewood', hex: '#B5605E' }, { name: 'Terracotta', hex: '#B4553C' },
      { name: 'Maroon Hour', hex: '#7A2338' }, { name: 'Coral Bloom', hex: '#E0705C' },
    ],
  },
  {
    id: 'petal-tint-trio', name: 'Petal Tint Lip Trio', category: 'Makeup', kind: 'Lip set', price: 72, compareAt: 96, rating: 4.7, reviews: 689,
    img: 'p-lip-trio', img2: 'p-lip-2', size: '3 × 3 g',
    short: 'Three sheer tints for every kind of day.',
    description: 'A wardrobe of barely-there colour: one nude, one rose, one warm brick. Sheer enough to apply without a mirror.',
    notes: ['Hyaluronic spheres', 'Camellia oil', 'Rose extract'],
    howTo: 'Swipe on bare lips or layer over Matte Lipstick for extra dimension.',
  },
  {
    id: 'soft-focus-palette', name: 'Soft Eye Palette', category: 'Makeup', kind: 'Eye palette', price: 58, rating: 4.8, reviews: 1543,
    img: 'p-palette', img2: 'p-palette-2', size: '12 × 1.2 g', bestseller: true,
    short: 'Twelve blurred mattes and candlelit shimmers.',
    description: 'A palette built around skin tones, not trends. Buttery mattes blend in seconds; the shimmers catch light without glitter.',
    notes: ['Talc-free', 'Fine-milled pigment', 'Squalane binder'],
    howTo: 'Sweep a matte through the crease, then press a shimmer on the lid with a fingertip.',
  },
  {
    id: 'lumiere-glow-kit', name: 'Lumière Glow Kit', category: 'Makeup', kind: 'Face kit', price: 96, compareAt: 124, rating: 4.9, reviews: 932,
    badge: 'Value set', img: 'p-glowkit', img2: 'f-glow', size: '5 pieces', bestseller: true,
    short: 'Blush, bronze, highlight and the brushes to place them.',
    description: 'Everything our artists reach for backstage. Five pieces that take skin from bare to sculpted and luminous in under five minutes.',
    notes: ['Cream blush', 'Soft bronzer', 'Balm highlighter', 'Two vegan brushes'],
    howTo: 'Bronze where the sun would land, blush high on the cheek, highlight last.',
  },
  {
    id: 'ambre-soleil-parfum', name: 'Nuit Lumè Perfume', category: 'Fragrance', kind: 'Perfume', price: 128, rating: 4.8, reviews: 512,
    badge: 'New', img: 'p-parfum', img2: 't-liquid', size: '50 ml', bestseller: true,
    short: 'Creamy sandalwood, pink pepper and sun-dried rose.',
    description: 'A skin-close scent that opens bright and settles into something golden. Made to be noticed only by the people you let near.',
    notes: ['Top: pink pepper, bergamot', 'Heart: rose absolute, orris', 'Base: Mysore sandalwood, amber'],
    howTo: 'Mist once over pulse points. Do not rub; let it settle.',
  },
  {
    id: 'the-ritual-set', name: 'The Ritual Set', category: 'Sets', kind: 'Discovery set', price: 148, compareAt: 196, rating: 4.9, reviews: 1287,
    badge: 'Save 24%', img: 'p-set', img2: 'p-set-2', size: '6 pieces', bestseller: true,
    short: 'The complete morning-to-night ritual, in one box.',
    description: 'Cleanse, treat, moisturise and finish. Six full-size essentials, wrapped in a keepsake box with a ritual guide.',
    notes: ['Velvet Petal Balm', 'Glass Skin Essence', 'Rose Dew Serum', 'Cloud Peptide Cream'],
    howTo: 'Follow the numbered ritual card inside the box, morning and night.',
  },
  {
    id: 'golden-hour-body-oil', name: 'Golden Hour Body Oil', category: 'Body', kind: 'Body oil', price: 54, rating: 4.7, reviews: 760,
    img: 'p-body', img2: 'p-body-2', size: '100 ml',
    short: 'A dry-touch oil that leaves a soft, sunlit sheen.',
    description: 'Fast-absorbing and never greasy. Apply after a shower and skin holds a faint, golden-hour glow until evening.',
    notes: ['Apricot kernel', 'Sunflower seed', 'Neroli', 'Vitamin E'],
    howTo: 'Smooth over damp skin after bathing. Add two drops to body cream for extra glow.',
  },
  /* ───────── Extended collection ───────── */
  {
    id: 'silk-barrier-moisturiser', name: 'Silk Barrier Moisturiser', category: 'Skincare', kind: 'Moisturiser', price: 58, rating: 4.8, reviews: 2214,
    badge: 'Bestseller', img: 'n-moist', img2: 'n-swatch', size: '50 ml', bestseller: true,
    short: 'A featherweight gel-cream that rebuilds a stressed barrier.',
    description: 'Ceramides and oat lipids in a cooling gel-cream. Skin feels calm within minutes and stays comfortable all day, even under makeup.',
    notes: ['Ceramide complex', 'Colloidal oat', 'Squalane', 'Allantoin'],
    howTo: 'Smooth over face and neck after serum, morning and night.',
  },
  {
    id: 'velvet-night-cream', name: 'Velvet Night Cream', category: 'Skincare', kind: 'Night cream', price: 72, rating: 4.8, reviews: 1388,
    img: 'n-night', img2: 't-cream', size: '50 ml',
    short: 'A rich overnight cream for bouncy, rested mornings.',
    description: 'A dense, velvety cream that melts at skin temperature and works quietly while you sleep. Wake to skin that looks smoother and plumper.',
    notes: ['Peptide complex', 'Shea butter', 'Rosehip oil', 'Niacinamide'],
    howTo: 'Warm a small amount between fingertips and press into skin as the last step at night.',
  },
  {
    id: 'botanical-eye-cream', name: 'Botanical Eye Cream', category: 'Skincare', kind: 'Eye cream', price: 48, rating: 4.7, reviews: 903,
    img: 'n-eye', img2: 'n-hand', size: '15 ml',
    short: 'A cushiony eye cream that brightens and depuffs.',
    description: 'Caffeine and cucumber water cool the eye area on contact while a soft-focus finish blurs the look of shadows.',
    notes: ['Caffeine', 'Cucumber water', 'Peptides', 'Vitamin K'],
    howTo: 'Tap a rice-grain amount around the orbital bone with your ring finger, morning and night.',
  },
  {
    id: 'pure-hyaluronic-drops', name: 'Pure Hyaluronic Drops', category: 'Skincare', kind: 'Serum', price: 46, rating: 4.8, reviews: 3102,
    img: 'n-hyal', img2: 'n-plates', size: '30 ml', bestseller: true,
    short: 'Five weights of hyaluronic acid for deep, lasting moisture.',
    description: 'A water-light serum that drenches every layer of the skin. The first step to glass-skin bounce, suitable for every skin type.',
    notes: ['Multi-weight hyaluronic acid', 'Panthenol', 'Glycerin', 'Rose water'],
    howTo: 'Press two drops into damp skin, then seal with moisturiser.',
  },
  {
    id: 'vitamin-c-glow-drops', name: 'Vitamin C Glow Drops', category: 'Skincare', kind: 'Serum', price: 62, rating: 4.7, reviews: 1176,
    badge: 'New', img: 'n-vitc', img2: 'n-leaves', size: '30 ml', bestseller: true,
    short: 'A golden brightening serum for an even, luminous tone.',
    description: 'Stable vitamin C paired with ferulic acid and a touch of turmeric. Skin looks brighter, more even and lit from within in two weeks.',
    notes: ['15% vitamin C', 'Ferulic acid', 'Turmeric root', 'Vitamin E'],
    howTo: 'Apply three drops every morning before moisturiser. Always follow with SPF.',
  },
  {
    id: 'bakuchiol-renewal-serum', name: 'Bakuchiol Renewal Serum', category: 'Skincare', kind: 'Serum', price: 78, rating: 4.9, reviews: 1844,
    img: 'n-baku', img2: 'n-mini', size: '30 ml', bestseller: true,
    short: 'The gentle retinol alternative for smoother texture.',
    description: 'Plant-derived bakuchiol refines texture and softens fine lines without the sensitivity. Gentle enough for every evening.',
    notes: ['1% bakuchiol', 'Squalane', 'Peptides', 'Centella'],
    howTo: 'Smooth three drops over clean skin in the evening, then follow with night cream.',
  },
  {
    id: 'cashmere-hand-cream', name: 'Cashmere Hand Cream', category: 'Body', kind: 'Hand cream', price: 28, rating: 4.8, reviews: 2560,
    img: 'n-hand', img2: 'n-swatch', size: '75 ml',
    short: 'A non-greasy hand cream with a soft-focus finish.',
    description: 'Absorbs in seconds, leaves no residue on your phone, and smells faintly of rose and white tea. The one you keep in every bag.',
    notes: ['Shea butter', 'Hyaluronic acid', 'Rose & white tea', 'Vitamin E'],
    howTo: 'Massage into hands and cuticles whenever they feel dry.',
  },
  {
    id: 'rose-bath-elixir', name: 'Rose Bath Elixir', category: 'Body', kind: 'Bath oil', price: 44, rating: 4.7, reviews: 612,
    img: 'n-bath', img2: 'p-body-2', size: '100 ml',
    short: 'A silky bath and body oil scented with damask rose.',
    description: 'A few drops turn a bath into a ritual. The oil disperses into the water and leaves skin softly scented and supple.',
    notes: ['Damask rose', 'Sweet almond oil', 'Jojoba', 'Geranium'],
    howTo: 'Add a capful to running water, or massage onto damp skin after showering.',
  },
  {
    id: 'rouge-velours-lipstick', name: 'Rouge Velours Lipstick', category: 'Makeup', kind: 'Matte lipstick', price: 36, rating: 4.8, reviews: 2987,
    badge: 'Bestseller', img: 'n-red', img2: 'p-lip-smear', size: '3.5 g', bestseller: true,
    short: 'A velvet-matte red that never feels dry.',
    description: 'Blurring matte pigment with a cushion of oils. One stroke of saturated colour that stays put through coffee and conversation.',
    notes: ['Rosehip oil', 'Hyaluronic spheres', 'Vitamin E'],
    howTo: 'Line the lips with the edge of the bullet, then fill in. Blot for a stain finish.',
    shades: [
      { name: 'Rouge Lumè', hex: '#B3182B' }, { name: 'Cherry Noir', hex: '#6E1022' }, { name: 'Brick Rose', hex: '#9C3B32' }, { name: 'Coral Kiss', hex: '#D9534A' },
    ],
  },
  {
    id: 'glass-shine-lip-gloss', name: 'Glass Shine Lip Gloss', category: 'Makeup', kind: 'Lip gloss', price: 26, rating: 4.7, reviews: 1452,
    badge: 'New', img: 'n-gloss', img2: 'p-lip-trio', size: '6 ml',
    short: 'A high-shine, non-sticky gloss with a fine golden shimmer.',
    description: 'A cushiony gloss that catches the light like glass. Wear it alone or over Matte Lipstick for extra dimension.',
    notes: ['Jojoba oil', 'Vitamin E', 'Fine gold pearl'],
    howTo: 'Glide on from the centre of the lips outward. Reapply as you like.',
    shades: [
      { name: 'Gilded', hex: '#E8B49A' }, { name: 'Rosé', hex: '#D98C95' }, { name: 'Bronze Kiss', hex: '#B9785C' },
    ],
  },
  {
    id: 'prism-shimmer-palette', name: 'Prism Shimmer Palette', category: 'Makeup', kind: 'Eye palette', price: 64, rating: 4.8, reviews: 1035,
    img: 'n-pans', img2: 'n-palette', size: '18 × 1 g',
    short: 'Eighteen jewel-toned shimmers and metallics.',
    description: 'From soft champagne to deep emerald. Buttery, high-shine shades that apply in one swipe with a fingertip or brush.',
    notes: ['Pressed pearl', 'Talc-free', 'Squalane binder'],
    howTo: 'Press onto the lid with a fingertip for maximum shine, or sweep with a damp brush.',
  },
  {
    id: 'artist-brush-collection', name: 'Artist Brush Collection', category: 'Makeup', kind: 'Brush set', price: 88, compareAt: 110, rating: 4.9, reviews: 744,
    badge: 'Save 20%', img: 'n-brushes', img2: 'p-palette-2', size: '8 brushes',
    short: 'The eight brushes our artists use backstage.',
    description: 'Ultra-soft vegan fibres, weighted handles and a rolled leather-look case. Everything from foundation buffing to precise liner.',
    notes: ['Vegan synthetic fibres', 'Weighted wood handles', 'Travel roll included'],
    howTo: 'Wash weekly with gentle soap, reshape and dry flat.',
  },
  {
    id: 'noir-absolu-parfum', name: 'Noir Absolu Parfum', category: 'Fragrance', kind: 'Parfum', price: 142, rating: 4.8, reviews: 488,
    badge: 'Limited', img: 'n-noir', img2: 't-liquid', size: '50 ml', bestseller: true,
    short: 'Dark rose, oud and vanilla — made for evening.',
    description: 'A deep, velvety parfum concentrate that unfolds slowly over hours. Smoky at first, then rose, then warm skin-close vanilla.',
    notes: ['Top: saffron, pink pepper', 'Heart: dark rose, oud', 'Base: vanilla, amber, musk'],
    howTo: 'Apply one spray to the base of the neck. A little lasts all night.',
  },
  {
    id: 'mini-ritual-discovery-kit', name: 'Mini Ritual Discovery Kit', category: 'Sets', kind: 'Travel set', price: 58, compareAt: 84, rating: 4.8, reviews: 1620,
    badge: 'Gift idea', img: 'n-mini', img2: 'n-leaves', size: '5 minis',
    short: 'Five travel-size bestsellers to try the ritual.',
    description: 'Cleanse, treat, hydrate and glow — the five formulas most customers start with, in a pouch that fits any bag.',
    notes: ['Velvet Petal Balm', 'Pure Hyaluronic Drops', 'Rose Dew Serum', 'Cloud Peptide Cream', 'Cashmere Hand Cream'],
    howTo: 'Follow the numbered minis morning and night for two weeks.',
  },
  /* ───────── More from the atelier ───────── */
  {
    id: 'petal-gel-cleanser', name: 'Petal Gel Cleanser', category: 'Skincare', kind: 'Cleanser', price: 36, rating: 4.7, reviews: 1418,
    img: 'x-cleanser', img2: 'x-texture', size: '150 ml',
    short: 'A cushiony gel that rinses clean, never tight.',
    description: 'A low-foam gel with rose water and oat that lifts away the day without stripping. Skin feels soft, calm and ready for serum.',
    notes: ['Rose water', 'Colloidal oat', 'Glycerin', 'Panthenol'],
    howTo: 'Massage a pump over damp skin for thirty seconds, then rinse with lukewarm water.',
  },
  {
    id: 'daily-veil-spf50', name: 'Daily Veil SPF 50', category: 'Skincare', kind: 'Sunscreen', price: 38, rating: 4.8, reviews: 2675,
    badge: 'New', img: 'x-spf', img2: 'x-tube', size: '50 ml',
    short: 'Weightless sun care with no white cast.',
    description: 'A sheer, fluid sunscreen that melts into every skin tone and sits beautifully under makeup. Made for Indian summers.',
    notes: ['Broad-spectrum SPF 50 PA++++', 'Niacinamide', 'Green tea', 'Vitamin E'],
    howTo: 'Apply two finger-lengths as the last step of your morning ritual. Reapply every two hours outdoors.',
  },
  {
    id: 'saffron-glow-serum', name: 'Saffron Glow Serum', category: 'Skincare', kind: 'Serum', price: 82, rating: 4.9, reviews: 1206,
    badge: 'Limited', img: 'x-dropper', img2: 'f-drop', size: '30 ml',
    short: 'Kashmiri saffron for a lit-from-within glow.',
    description: 'A golden serum that brightens dull skin and evens tone over four weeks. Light enough for day, rich enough to feel like a treat.',
    notes: ['Kashmiri saffron', 'Licorice root', 'Vitamin C', 'Squalane'],
    howTo: 'Press three drops into clean skin morning and evening, before moisturiser.',
  },
  {
    id: 'rose-cleansing-oil', name: 'Rose Cleansing Oil', category: 'Skincare', kind: 'Cleansing oil', price: 44, rating: 4.7, reviews: 932,
    img: 'x-oil', img2: 't-liquid', size: '120 ml',
    short: 'Melts makeup and sunscreen in one gentle step.',
    description: 'A silky oil that dissolves long-wear makeup, then turns milky with water and rinses away without residue.',
    notes: ['Rosehip oil', 'Sweet almond', 'Rose otto', 'Vitamin E'],
    howTo: 'Massage onto dry skin, add a splash of water to emulsify, then rinse.',
  },
  {
    id: 'velvet-blush', name: 'Velvet Blush', category: 'Makeup', kind: 'Powder blush', price: 32, rating: 4.8, reviews: 1874,
    img: 'x-blush', img2: 'x-pigment', size: '6 g',
    short: 'A soft-focus flush that builds without patches.',
    description: 'Finely milled powder that blurs onto the cheek and stays put all day. One sweep for a hint, two for a rosy flush.',
    notes: ['Fine-milled pigment', 'Rose extract', 'Silk powder'],
    howTo: 'Smile, then sweep onto the apples of the cheeks and blend up toward the temples.',
    shades: [{ name: 'Petal', hex: '#E3A1A0' }, { name: 'Rose', hex: '#C8737A' }, { name: 'Mauve', hex: '#A35D6B' }],
  },
  {
    id: 'silk-setting-powder', name: 'Silk Setting Powder', category: 'Makeup', kind: 'Loose powder', price: 40, rating: 4.7, reviews: 1092,
    img: 'x-powder', img2: 'n-pans', size: '10 g',
    short: 'A weightless veil that sets makeup and softens shine.',
    description: 'A translucent loose powder that locks makeup in place and blurs pores without looking dry or cakey.',
    notes: ['Rice powder', 'Silica', 'Talc-free'],
    howTo: 'Press lightly over the T-zone with a puff, then sweep away the excess with a fluffy brush.',
  },
  {
    id: 'lash-lift-mascara', name: 'Lash Lift Mascara', category: 'Makeup', kind: 'Mascara', price: 30, rating: 4.8, reviews: 3341,
    badge: 'Bestseller', img: 'x-mascara', img2: 'f-lash', size: '9 ml',
    short: 'Lifted, separated lashes that hold their curl.',
    description: 'A tapered brush and a flexible formula that lift every lash from root to tip. No clumps, no flakes, washes off with warm water.',
    notes: ['Castor oil', 'Rice bran wax', 'Pro-vitamin B5'],
    howTo: 'Wiggle the brush at the lash root, then sweep up. Add a second coat while still wet.',
  },
  {
    id: 'lip-cheek-tint', name: 'Lip & Cheek Tint', category: 'Makeup', kind: 'Cream tint', price: 28, rating: 4.7, reviews: 1563,
    img: 'x-swatch', img2: 'p-lip-smear', size: '5 g',
    short: 'One sheer colour for lips and cheeks.',
    description: 'A creamy balm-tint that melts into skin for a fresh, just-pinched look. Perfect for days when you want colour in seconds.',
    notes: ['Shea butter', 'Rosehip oil', 'Vitamin E'],
    howTo: 'Dab onto lips and cheeks with a fingertip and blend with a tapping motion.',
    shades: [{ name: 'Coral', hex: '#E27B6B' }, { name: 'Berry', hex: '#9E3B54' }],
  },
  {
    id: 'blush-brush-duo', name: 'Blush Brush Duo', category: 'Makeup', kind: 'Brush set', price: 46, rating: 4.9, reviews: 618,
    img: 'x-brushes', img2: 'n-brushes', size: '2 brushes',
    short: 'Two soft, vegan brushes for cheeks and highlight.',
    description: 'A domed blush brush and a tapered highlighter brush with ultra-soft vegan bristles and weighted handles.',
    notes: ['Vegan bristles', 'Weighted handles', 'Travel pouch included'],
    howTo: 'Use the domed brush for blush, the tapered brush for highlight. Wash weekly with gentle soap.',
  },
  {
    id: 'rose-petal-mist', name: 'Rose Petal Mist', category: 'Fragrance', kind: 'Body mist', price: 48, rating: 4.7, reviews: 845,
    badge: 'New', img: 'x-mist', img2: 'f-bokeh', size: '100 ml',
    short: 'A light veil of Damask rose and soft musk.',
    description: 'A fresh, gentle mist for hair and body. Wear it alone for a whisper of rose, or layer it under Nuit Lumè Perfume.',
    notes: ['Top: pink grapefruit', 'Heart: Damask rose', 'Base: white musk'],
    howTo: 'Mist over hair and body from an arm’s length away.',
  },
  {
    id: 'santal-candle', name: 'Santal Candle', category: 'Fragrance', kind: 'Scented candle', price: 56, rating: 4.9, reviews: 734,
    img: 'x-candle', img2: 'x-candle-2', size: '220 g',
    short: 'Creamy sandalwood for slow evenings.',
    description: 'Hand-poured soy wax in a stone vessel, scented with Mysore sandalwood and a touch of vanilla. Around fifty hours of burn.',
    notes: ['Soy wax', 'Cotton wick', 'Sandalwood, vanilla, cedar'],
    howTo: 'Burn for two hours the first time so the wax melts evenly. Trim the wick before each use.',
  },
  {
    id: 'amber-glow-candle', name: 'Amber Glow Candle', category: 'Fragrance', kind: 'Scented candle', price: 52, rating: 4.8, reviews: 509,
    img: 'x-candle-3', img2: 'x-candles', size: '200 g',
    short: 'Warm amber and jasmine, like a festive evening.',
    description: 'A golden, glowing scent of amber, jasmine and a little spice. Made to fill a room softly, never heavily.',
    notes: ['Soy wax', 'Cotton wick', 'Amber, jasmine, cardamom'],
    howTo: 'Keep away from drafts and never leave a burning candle unattended.',
  },
  {
    id: 'whipped-body-butter', name: 'Whipped Body Butter', category: 'Body', kind: 'Body butter', price: 42, rating: 4.8, reviews: 1987,
    img: 'x-butter', img2: 'x-jars', size: '200 ml',
    short: 'Cloud-light butter for deeply soft skin.',
    description: 'Shea and kokum butter whipped into a mousse that melts on contact and keeps skin soft for twenty-four hours.',
    notes: ['Shea butter', 'Kokum butter', 'Rose oil', 'Vitamin E'],
    howTo: 'Warm a scoop between the palms and smooth over damp skin after bathing.',
  },
  {
    id: 'silk-body-lotion', name: 'Silk Body Lotion', category: 'Body', kind: 'Body lotion', price: 34, rating: 4.7, reviews: 1325,
    img: 'x-lotion', img2: 'n-hand', size: '250 ml',
    short: 'Everyday hydration that sinks in fast.',
    description: 'A light, fast-absorbing lotion with a soft rose scent. You can dress straight after applying.',
    notes: ['Aloe vera', 'Glycerin', 'Almond oil', 'Rose'],
    howTo: 'Apply generously all over, morning or night.',
  },
  {
    id: 'self-care-gift-box', name: 'Self-Care Gift Box', category: 'Sets', kind: 'Gift set', price: 118, compareAt: 152, rating: 4.9, reviews: 864,
    badge: 'Gift idea', img: 'x-giftbox', img2: 'x-jars', size: '4 pieces',
    short: 'A ready-to-gift box for someone special.',
    description: 'Body butter, cleanser, lip and cheek tint and a candle, packed in a keepsake box with a handwritten-style card.',
    notes: ['Whipped Body Butter', 'Petal Gel Cleanser', 'Lip & Cheek Tint', 'Santal Candle'],
    howTo: 'Wrap, gift, and let them start their own ritual.',
  },
]

export const getProduct = (id?: string) => products.find((p) => p.id === id)
export const money = (n: number) => `$${n.toFixed(n % 1 ? 2 : 0)}`

export const categories = [
  { name: 'Skincare', img: 'p-set-2', line: 'Cleanse, treat, cushion.' },
  { name: 'Makeup', img: 'p-glowkit', line: 'Colour that looks like skin.' },
  { name: 'Fragrance', img: 'p-parfum', line: 'Scents worn close.' },
  { name: 'Body', img: 'p-body-2', line: 'Head-to-toe softness.' },
].map((c) => ({ ...c, count: products.filter((p) => p.category === c.name).length }))

export const perks = ['Complimentary shipping over $60', 'Vegan & cruelty-free', 'Refillable glass', 'Two free samples with every order', '30-day returns', 'Dermatologist tested', 'Carbon-neutral delivery']

export const rituals = [
  {
    n: '01', name: 'Morning Dew', time: '4 min', img: 'f-mirror', text: 'Three light layers that wake the skin without weighing it down.',
    steps: [
      { t: 'Glass Skin Essence', how: 'Press two drops into skin that is still damp from washing. It lays down the first, invisible layer of water.' },
      { t: 'Rose Dew Serum', how: 'Smooth three drops upward from the jaw and wait thirty seconds while it settles in.' },
      { t: 'Cloud Peptide Cream', how: 'Warm a pea-sized amount between your fingertips and press it in to seal every layer beneath.' },
    ],
  },
  {
    n: '02', name: 'Evening Unwind', time: '7 min', img: 'f-glass', text: 'A slow double cleanse and an oil massage to close the day.',
    steps: [
      { t: 'Velvet Petal Balm', how: 'Massage onto dry skin. The balm melts make-up and sunscreen, then turns milky with a splash of warm water.' },
      { t: 'A second, gentle cleanse', how: 'Rinse, then wash once more so the skin is clean enough to drink in what follows.' },
      { t: 'Midnight Renewal Oil', how: 'Four drops, pressed in with slow upward strokes. Breathe out. The day is done.' },
    ],
  },
  {
    n: '03', name: 'Weekly Reset', time: '20 min', img: 'f-facial', text: 'A studio-style mask and facial massage for the quietest evening of your week.',
    steps: [
      { t: 'Cleanse', how: 'Begin with the Velvet Petal Balm, exactly as in your evening ritual.' },
      { t: 'The ten-minute mask', how: 'Spread Cloud Peptide Cream in a generous layer and leave it to soak in like a mask.' },
      { t: 'Facial massage', how: 'Press the remainder in with long strokes from the centre of the face outward, to soften and de-puff.' },
    ],
  },
  {
    n: '04', name: 'Five-Minute Glow', time: '5 min', img: 'f-glow', text: 'Bronze, blush, highlight. The backstage routine our artists actually use.',
    steps: [
      { t: 'Warmth', how: 'Sweep the bronzer from the Lumière Glow Kit across the temples and under the cheekbones.' },
      { t: 'Flush', how: 'Tap blush onto the apples of the cheeks and blend upward towards the bronzer.' },
      { t: 'Matte Lipstick', how: 'Dab it on with a fingertip for a soft stain that looks like your lips, only better.' },
    ],
  },
  {
    n: '05', name: 'Golden Hour', time: '3 min', img: 'f-drop', text: 'Body oil and one mist of amber, done before the towel is dry.',
    steps: [
      { t: 'Golden Hour Body Oil', how: 'Smooth it over skin that is still wet from the shower. The water helps it spread and sink in.' },
      { t: 'Pat, never rub', how: 'Press the towel gently, so the oil stays behind as a soft, golden sheen.' },
      { t: 'Nuit Lumè Perfume', how: 'One mist at the pulse points. Warm, quiet, and close to the skin all day.' },
    ],
  },
]

export const journey = [
  { title: 'The Awakening', img: 'rose', text: 'Every formula begins in the garden. Our damask roses are picked by hand before sunrise, while the petals are still closed around their oils.' },
  { title: 'The Distillation', img: 't-gel', text: 'Petals are steam-distilled within hours, a few miles from the field. It takes four thousand of them to make one small bottle of rose water.' },
  { title: 'The Texture', img: 't-silk', text: 'In the lab, each cream is whipped in small batches and tested on skin, not on paper. If it does not feel like nothing, we start again.' },
  { title: 'The Vessel', img: 'cream-ripple', text: 'Frosted glass, weighted lids, refills that click into place. The jar on your shelf is made to be kept for years.' },
  { title: 'The Signature', img: 'lume-jar', text: 'What reaches you is quiet on purpose: one cream, one ritual, one moment in the morning that is entirely yours.' },
]

export const studios = [
  { city: 'Paris', area: 'Le Marais', img: 's-arch', hours: 'Mon – Sat · 10 – 19', text: 'Our first studio. Skin consultations, shade matching and a refill bar under a vaulted ceiling.' },
  { city: 'Lisbon', area: 'Chiado', img: 's-shelf', hours: 'Tue – Sun · 11 – 20', text: 'A sunlit atelier with a fragrance library and a courtyard for slow afternoons.' },
  { city: 'Copenhagen', area: 'Indre By', img: 's-white', hours: 'Mon – Sat · 10 – 18', text: 'Pared-back and calm. Book a forty-minute facial or simply come to try textures.' },
  { city: 'New York', area: 'SoHo', img: 's-salon', hours: 'Daily · 10 – 20', text: 'Our largest space: eight artist chairs, masterclasses every Thursday, and the full collection.' },
]

export const artists = [
  { name: 'Ananya Iyer', role: 'Global Artistry Director', city: 'Paris', img: 'f-auburn' },
  { name: 'Kavya Menon', role: 'Skin & Complexion Lead', city: 'New York', img: 'f-gold' },
  { name: 'Meera Kapoor', role: 'Editorial Artist', city: 'Copenhagen', img: 'f-porcelain' },
  { name: 'Ishita Sharma', role: 'Colour Specialist', city: 'Lisbon', img: 'f-copper' },
  { name: 'Riya Nair', role: 'Facialist', city: 'Copenhagen', img: 'f-freckle' },
]

export const testimonials = [
  { name: 'Aishwarya R.', where: 'Chennai', product: 'Cloud Peptide Cream', text: 'I have tried every cream at every price. This is the first one I have finished and reordered. It disappears into my skin and I just look rested.' },
  { name: 'Priya S.', where: 'Bengaluru', product: 'Rose Dew Serum', text: 'Three weeks in and my partner asked if I had changed my foundation. I was not wearing any.' },
  { name: 'Divya K.', where: 'Mumbai', product: 'Matte Lipstick', text: 'Rosewood is the perfect my-lips-but-better shade. The case feels like jewellery.' },
  { name: 'Lakshmi V.', where: 'Coimbatore', product: 'The Ritual Set', text: 'Bought it as a gift, kept it for myself. The ritual card makes it feel like a ten-minute spa visit.' },
  { name: 'Nandini M.', where: 'Hyderabad', product: 'Midnight Renewal Oil', text: 'My skin is sensitive to almost everything. This oil is the only thing I trust in winter.' },
  { name: 'Zara A.', where: 'New Delhi', product: 'Nuit Lumè Perfume', text: 'Warm, soft, never loud. I get asked what I am wearing at least once a week.' },
  { name: 'Sneha P.', where: 'Pune', product: 'Velvet Petal Balm', text: 'Takes off waterproof mascara without any rubbing. The texture is unreal.' },
  { name: 'Tanvi J.', where: 'Jaipur', product: 'Lumière Glow Kit', text: 'Five minutes and I look like I had my makeup done. The brushes alone are worth it.' },
  { name: 'Anjali T.', where: 'Kochi', product: 'Glass Skin Essence', text: 'Light as water, but my skin stays hydrated all day in the office air-con.' },
]

export const plans = [
  { name: 'Dew', monthly: 19, yearly: 15, line: 'A monthly refill, on your schedule.', features: ['One full-size refill each month', 'Free shipping on every order', 'Skip or pause any time'] },
  { name: 'Bloom', monthly: 39, yearly: 31, line: 'The full ritual, plus studio perks.', featured: true, features: ['Two full-size products each month', 'Early access to launches', 'Quarterly studio facial', '15% off everything else', 'Birthday gift'] },
  { name: 'Atelier', monthly: 79, yearly: 63, line: 'A personal artist and everything we make.', features: ['Four products each month', 'Dedicated artist on call', 'Monthly studio treatment', '25% off everything else', 'Invitations to private previews'] },
]

export const faqs = [
  { q: 'Are your products suitable for sensitive skin?', a: 'Every formula is dermatologist tested and made without added fragrance in our skincare line. If your skin is reactive, we suggest starting with the Cloud Peptide Cream and patch testing for 24 hours.' },
  { q: 'How do refills work?', a: 'Most jars and bottles have an inner pod that lifts out. Order a refill, click it into your existing vessel, and send the empty pod back to us in the prepaid sleeve.' },
  { q: 'Do you test on animals?', a: 'Never. We are certified cruelty-free and every product in the collection is vegan.' },
  { q: 'How long does delivery take?', a: 'Orders ship within one working day. Standard delivery takes 2–4 days; express arrives next day in most cities. Shipping is free over $60.' },
  { q: 'Can I return something I have opened?', a: 'Yes. If a product is not right for you, return it within 30 days, opened or not, for a full refund.' },
  { q: 'How do I book a studio appointment?', a: 'Choose a studio from the Studios section and pick a time, or call us on +91 99442 90218. Services start at $25 for shade matching; Bloom and Atelier members receive treatments as part of their membership.' },
  { q: 'How can I contact you?', a: 'Write to sanjanasan1606@gmail.com or call +91 99442 90218. We reply to every message within one working day.' },
]

export const heroWords = ['glow', 'ritual', 'radiance', 'confidence', 'bloom']
