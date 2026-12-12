// Crop catalog values are modeled estimates drafted with AI assistance and
// reviewed against common hydroponic references. They are scenario inputs,
// not agronomic recommendations or field-validated results.

export type CatalogCrop = {
  id: string
  name: string
  category: 'microgreen' | 'leafy green' | 'herb' | 'fruiting vegetable' | 'legume' | 'root vegetable' | 'grass'
  yieldPerM2: number
  pricePerKg: number
  costPerKg: number
  tempMin: number
  tempMax: number
  frost: boolean
  nutrition: string[]
  notes: string
  source?: 'catalog' | 'ai-researched' | 'custom'
}

export const catalog: CatalogCrop[] = [
  { id: 'lettuce', name: 'Lettuce', category: 'leafy green', yieldPerM2: 18, pricePerKg: 5.5, costPerKg: 2.8, tempMin: 15, tempMax: 22, frost: false, nutrition: ['vitamin-a', 'vitamin-k', 'folate'], notes: 'Cool-season; high light; frequent harvest.', source: 'catalog' },
  { id: 'basil', name: 'Basil', category: 'herb', yieldPerM2: 12, pricePerKg: 22, costPerKg: 10, tempMin: 20, tempMax: 28, frost: false, nutrition: ['vitamin-k', 'antioxidants'], notes: 'Warm, bright; pinch tips for bushy growth.', source: 'catalog' },
  { id: 'tomato', name: 'Tomato', category: 'fruiting vegetable', yieldPerM2: 35, pricePerKg: 4.5, costPerKg: 2.5, tempMin: 20, tempMax: 27, frost: false, nutrition: ['vitamin-c', 'antioxidants', 'fiber'], notes: 'Warm, high-light; trellis and prune vines.', source: 'catalog' },
  { id: 'strawberry', name: 'Strawberry', category: 'fruiting vegetable', yieldPerM2: 6, pricePerKg: 11, costPerKg: 6, tempMin: 15, tempMax: 24, frost: false, nutrition: ['vitamin-c', 'antioxidants', 'fiber'], notes: 'Cool-moderate; pollinate and manage runners.', source: 'catalog' },
  { id: 'microgreens-mixed-brassica', name: 'Microgreens (mixed brassica)', category: 'microgreen', yieldPerM2: 30, pricePerKg: 30, costPerKg: 15, tempMin: 18, tempMax: 24, frost: false, nutrition: ['vitamin-c', 'vitamin-k', 'antioxidants'], notes: 'Fast cycles; shallow trays; even moisture.', source: 'catalog' },
  { id: 'kale', name: 'Kale', category: 'leafy green', yieldPerM2: 10, pricePerKg: 5.5, costPerKg: 2.8, tempMin: 15, tempMax: 22, frost: true, nutrition: ['vitamin-a', 'vitamin-c', 'vitamin-k'], notes: 'Cool-season; harvest outer leaves repeatedly.', source: 'catalog' },
  { id: 'spinach', name: 'Spinach', category: 'leafy green', yieldPerM2: 8, pricePerKg: 6.5, costPerKg: 3.5, tempMin: 10, tempMax: 20, frost: true, nutrition: ['vitamin-a', 'vitamin-k', 'iron'], notes: 'Cool, bright; avoid heat-induced bolting.', source: 'catalog' },
  { id: 'arugula', name: 'Arugula', category: 'leafy green', yieldPerM2: 9, pricePerKg: 10, costPerKg: 5, tempMin: 15, tempMax: 22, frost: true, nutrition: ['vitamin-k', 'folate', 'antioxidants'], notes: 'Cool-season; quick harvest before bolting.', source: 'catalog' },
  { id: 'cilantro', name: 'Cilantro', category: 'herb', yieldPerM2: 6, pricePerKg: 10, costPerKg: 5, tempMin: 15, tempMax: 24, frost: true, nutrition: ['vitamin-k', 'antioxidants'], notes: 'Cool-moderate; succession sow to avoid bolting.', source: 'catalog' },
  { id: 'mint', name: 'Mint', category: 'herb', yieldPerM2: 8, pricePerKg: 14, costPerKg: 7, tempMin: 18, tempMax: 26, frost: true, nutrition: ['vitamin-a', 'antioxidants'], notes: 'Moderate warmth; contain roots; frequent cuts.', source: 'catalog' },
  { id: 'parsley', name: 'Parsley', category: 'herb', yieldPerM2: 7, pricePerKg: 8, costPerKg: 4, tempMin: 15, tempMax: 24, frost: true, nutrition: ['vitamin-a', 'vitamin-c', 'vitamin-k'], notes: 'Cool-moderate; slow establishment; repeated cuts.', source: 'catalog' },
  { id: 'chives', name: 'Chives', category: 'herb', yieldPerM2: 5, pricePerKg: 18, costPerKg: 9, tempMin: 15, tempMax: 24, frost: true, nutrition: ['vitamin-k', 'antioxidants'], notes: 'Cool-moderate; clump harvest; trim regularly.', source: 'catalog' },
  { id: 'dill', name: 'Dill', category: 'herb', yieldPerM2: 4, pricePerKg: 15, costPerKg: 7, tempMin: 15, tempMax: 24, frost: false, nutrition: ['vitamin-a', 'vitamin-c'], notes: 'Cool-moderate; succession sow; avoid heat.', source: 'catalog' },
  { id: 'oregano', name: 'Oregano', category: 'herb', yieldPerM2: 5, pricePerKg: 20, costPerKg: 10, tempMin: 18, tempMax: 27, frost: true, nutrition: ['vitamin-k', 'antioxidants'], notes: 'Warm, bright; dryish media; pinch flowers.', source: 'catalog' },
  { id: 'thyme', name: 'Thyme', category: 'herb', yieldPerM2: 4, pricePerKg: 20, costPerKg: 10, tempMin: 18, tempMax: 27, frost: true, nutrition: ['vitamin-c', 'antioxidants'], notes: 'Warm, bright; well-drained media; low humidity.', source: 'catalog' },
  { id: 'cucumber', name: 'Cucumber', category: 'fruiting vegetable', yieldPerM2: 45, pricePerKg: 3, costPerKg: 1.8, tempMin: 20, tempMax: 28, frost: false, nutrition: ['vitamin-c', 'fiber'], notes: 'Warm, high-light; trellis; steady fertigation.', source: 'catalog' },
  { id: 'bell-pepper', name: 'Bell Pepper', category: 'fruiting vegetable', yieldPerM2: 14, pricePerKg: 6, costPerKg: 3.5, tempMin: 20, tempMax: 28, frost: false, nutrition: ['vitamin-c', 'vitamin-a', 'antioxidants'], notes: 'Warm, high-light; support heavy fruit loads.', source: 'catalog' },
  { id: 'chili-pepper', name: 'Chili Pepper', category: 'fruiting vegetable', yieldPerM2: 8, pricePerKg: 8, costPerKg: 4.5, tempMin: 20, tempMax: 30, frost: false, nutrition: ['vitamin-c', 'vitamin-a', 'antioxidants'], notes: 'Warm, bright; moderate pruning; avoid cold.', source: 'catalog' },
  { id: 'green-beans', name: 'Green Beans', category: 'legume', yieldPerM2: 5, pricePerKg: 6, costPerKg: 3.5, tempMin: 18, tempMax: 27, frost: false, nutrition: ['fiber', 'folate', 'protein'], notes: 'Warm-season; pollinate; frequent picking.', source: 'catalog' },
  { id: 'zucchini', name: 'Zucchini', category: 'fruiting vegetable', yieldPerM2: 22, pricePerKg: 4, costPerKg: 2.2, tempMin: 18, tempMax: 27, frost: false, nutrition: ['vitamin-c', 'fiber'], notes: 'Warm, high-light; large plants; pollinate.', source: 'catalog' },
  { id: 'eggplant', name: 'Eggplant', category: 'fruiting vegetable', yieldPerM2: 16, pricePerKg: 4.5, costPerKg: 2.5, tempMin: 20, tempMax: 28, frost: false, nutrition: ['fiber', 'antioxidants'], notes: 'Warm, high-light; trellis; consistent moisture.', source: 'catalog' },
  { id: 'bok-choy', name: 'Bok Choy', category: 'leafy green', yieldPerM2: 12, pricePerKg: 6, costPerKg: 3, tempMin: 15, tempMax: 22, frost: true, nutrition: ['vitamin-a', 'vitamin-c', 'vitamin-k'], notes: 'Cool-season; quick maturity; avoid heat.', source: 'catalog' },
  { id: 'swiss-chard', name: 'Swiss Chard', category: 'leafy green', yieldPerM2: 10, pricePerKg: 5.5, costPerKg: 2.8, tempMin: 15, tempMax: 24, frost: true, nutrition: ['vitamin-a', 'vitamin-k', 'iron'], notes: 'Cool-moderate; cut-and-come-again leaves.', source: 'catalog' },
  { id: 'celery', name: 'Celery', category: 'leafy green', yieldPerM2: 8, pricePerKg: 4.5, costPerKg: 2.5, tempMin: 15, tempMax: 22, frost: false, nutrition: ['vitamin-k', 'fiber'], notes: 'Cool, bright; steady moisture; avoid stress.', source: 'catalog' },
  { id: 'radish', name: 'Radish', category: 'root vegetable', yieldPerM2: 6, pricePerKg: 4.5, costPerKg: 2.2, tempMin: 15, tempMax: 22, frost: true, nutrition: ['vitamin-c', 'fiber'], notes: 'Cool-season; fast cycles; uniform moisture.', source: 'catalog' },
  { id: 'pea-shoots', name: 'Pea Shoots', category: 'microgreen', yieldPerM2: 14, pricePerKg: 15, costPerKg: 8, tempMin: 15, tempMax: 22, frost: true, nutrition: ['vitamin-a', 'vitamin-c', 'protein'], notes: 'Cool, bright; dense trays; harvest young.', source: 'catalog' },
  { id: 'sunflower-microgreens', name: 'Sunflower Microgreens', category: 'microgreen', yieldPerM2: 18, pricePerKg: 26, costPerKg: 14, tempMin: 18, tempMax: 26, frost: false, nutrition: ['vitamin-c', 'antioxidants', 'protein'], notes: 'Warm, bright; soak seed; avoid mold.', source: 'catalog' },
  { id: 'wheatgrass', name: 'Wheatgrass', category: 'grass', yieldPerM2: 24, pricePerKg: 18, costPerKg: 9, tempMin: 15, tempMax: 24, frost: true, nutrition: ['vitamin-a', 'vitamin-c', 'antioxidants'], notes: 'Cool-moderate; dense trays; harvest at jointing.', source: 'catalog' },
]

export function findCrop(name: string): CatalogCrop | undefined {
  const normalized = name.trim().toLowerCase()
  if (!normalized) return undefined
  return catalog.find(crop => crop.id === normalized || crop.name.toLowerCase() === normalized)
    ?? catalog.find(crop => crop.name.toLowerCase().includes(normalized) || normalized.includes(crop.name.toLowerCase()))
}

export function searchCatalog(query: string, limit = 8): CatalogCrop[] {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return []
  const starts = catalog.filter(crop => crop.name.toLowerCase().startsWith(normalized))
  const contains = catalog.filter(crop => !starts.includes(crop) && (crop.name.toLowerCase().includes(normalized) || crop.category.includes(normalized)))
  return [...starts, ...contains].slice(0, limit)
}

export type Portfolio = {
  id: string
  name: string
  rationale: string
  nutrition: string[]
  entries: { cropId: string; allocation: number }[]
}

// Portfolio presets group crops by nutritional-demand needs. Allocations are
// starting points for scenario modeling, not dietary advice.
export const portfolios: Portfolio[] = [
  {
    id: 'high-value-microgreens',
    name: 'High-value microgreens',
    rationale: 'Short-cycle, high price-per-kg trays aimed at premium nutrition density.',
    nutrition: ['vitamin-c', 'vitamin-k', 'antioxidants', 'protein'],
    entries: [
      { cropId: 'microgreens-mixed-brassica', allocation: 40 },
      { cropId: 'sunflower-microgreens', allocation: 25 },
      { cropId: 'pea-shoots', allocation: 20 },
      { cropId: 'wheatgrass', allocation: 15 },
    ],
  },
  {
    id: 'iron-and-folate',
    name: 'Iron & folate greens',
    rationale: 'Leafy mix weighted toward iron, folate, and vitamin K demand.',
    nutrition: ['iron', 'folate', 'vitamin-k'],
    entries: [
      { cropId: 'spinach', allocation: 30 },
      { cropId: 'kale', allocation: 25 },
      { cropId: 'swiss-chard', allocation: 25 },
      { cropId: 'bok-choy', allocation: 20 },
    ],
  },
  {
    id: 'vitamin-c-garden',
    name: 'Vitamin C garden',
    rationale: 'Fruiting crops and greens weighted toward vitamin C and antioxidant demand.',
    nutrition: ['vitamin-c', 'antioxidants'],
    entries: [
      { cropId: 'bell-pepper', allocation: 30 },
      { cropId: 'strawberry', allocation: 25 },
      { cropId: 'tomato', allocation: 25 },
      { cropId: 'kale', allocation: 20 },
    ],
  },
  {
    id: 'culinary-herbs',
    name: 'Culinary herbs',
    rationale: 'Compact, high-margin fresh herbs for kitchens and local markets.',
    nutrition: ['vitamin-k', 'antioxidants'],
    entries: [
      { cropId: 'basil', allocation: 30 },
      { cropId: 'cilantro', allocation: 25 },
      { cropId: 'mint', allocation: 20 },
      { cropId: 'parsley', allocation: 25 },
    ],
  },
  {
    id: 'balanced-nutrition',
    name: 'Balanced nutrition mix',
    rationale: 'Spread across leafy, fruiting, and legume crops for broad vitamin, fiber, and protein coverage.',
    nutrition: ['vitamin-a', 'vitamin-c', 'fiber', 'protein'],
    entries: [
      { cropId: 'lettuce', allocation: 25 },
      { cropId: 'tomato', allocation: 25 },
      { cropId: 'green-beans', allocation: 20 },
      { cropId: 'spinach', allocation: 15 },
      { cropId: 'cucumber', allocation: 15 },
    ],
  },
]

export function portfolioCrops(portfolio: Portfolio) {
  return portfolio.entries
    .map(entry => {
      const crop = findCrop(entry.cropId)
      return crop ? { ...crop, allocation: entry.allocation } : undefined
    })
    .filter((crop): crop is CatalogCrop & { allocation: number } => Boolean(crop))
}

// Coarse climate proxy: mean annual temperature at sea level falls roughly
// 0.55 degrees C per degree of latitude from the equatorial mean.
export function meanAnnualTemp(latitude: number) {
  return 30 - 0.55 * Math.abs(latitude)
}

// Suitability score 0..1 for a crop at a mean annual temperature.
// greenhouse = true widens the tolerated band to reflect protection from
// cold snaps, frost, wind, insects, and heavy rain — a coarse modeled
// estimate, not an agronomic assessment.
export function suitability(crop: { tempMin: number; tempMax: number; frost?: boolean }, meanTemp: number, greenhouse: boolean) {
  const coldSlack = greenhouse ? 12 : crop.frost ? 5 : 2
  const heatSlack = greenhouse ? 6 : 2
  const low = crop.tempMin - coldSlack
  const high = crop.tempMax + heatSlack
  if (meanTemp >= crop.tempMin && meanTemp <= crop.tempMax) return 1
  if (meanTemp < low || meanTemp > high) return 0
  if (meanTemp < crop.tempMin) return (meanTemp - low) / (crop.tempMin - low)
  return (high - meanTemp) / (high - crop.tempMax)
}

export function portfolioSuitability(crops: { tempMin: number; tempMax: number; frost?: boolean }[], latitude: number, greenhouse: boolean) {
  if (!crops.length) return 0
  const mean = meanAnnualTemp(latitude)
  const scores = crops.map(crop => suitability(crop, mean, greenhouse))
  return scores.reduce((total, score) => total + score, 0) / scores.length
}

export type ResearchedCrop = CatalogCrop & { source: 'ai-researched' }

export async function researchCrop(name: string, signal?: AbortSignal): Promise<ResearchedCrop> {
  const response = await fetch('/api/crop-research', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ crop: name }),
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(30000)]) : AbortSignal.timeout(30000),
  })
  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(detail || 'Crop research unavailable')
  }
  const crop = await response.json()
  return { ...crop, source: 'ai-researched' }
}
