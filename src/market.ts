// Regional commodity market model: every number here is an illustrative
// modeled concept, not market data, price discovery, or agronomic advice.

import type { CatalogCrop } from './crops.ts'

export type Climate = {
  id: string
  name: string
  meanTemp: number
  swing: number
  scarcityBase: number
  note: string
}

export const climates: Climate[] = [
  { id: 'arid', name: 'Arid / desert', meanTemp: 29, swing: 9, scarcityBase: 1.5, note: 'Fresh produce is often imported; scarcity premiums are modeled higher.' },
  { id: 'tropical', name: 'Tropical', meanTemp: 27, swing: 3, scarcityBase: 1.1, note: 'Year-round warmth; outdoor abundance moderates modeled scarcity.' },
  { id: 'temperate', name: 'Temperate', meanTemp: 18, swing: 8, scarcityBase: 1.0, note: 'Seasonal outdoor production; moderate modeled scarcity.' },
  { id: 'cool', name: 'Cool / highland', meanTemp: 12, swing: 6, scarcityBase: 1.25, note: 'Short outdoor season lifts modeled scarcity for warm-season crops.' },
]

// Fraction of the climate's modeled seasonal temperature band that falls
// inside the crop's optimal range: 1 means the climate stays within the
// crop's optimum year-round, 0 means it never does. A floor of 0.2 reflects
// that greenhouse climate control makes even a poor outdoor match partially
// workable, at rising energy cost.
export function climateSuitability(crop: CatalogCrop, climate: Climate): number {
  const low = climate.meanTemp - climate.swing
  const high = climate.meanTemp + climate.swing
  const overlap = Math.max(0, Math.min(high, crop.tempMax) - Math.max(low, crop.tempMin))
  const bandWidth = Math.max(high - low, 1)
  const suitability = Math.max(0, Math.min(1, 0.2 + 0.8 * (overlap / bandWidth)))
  return Number(suitability.toFixed(2))
}

// Modeled scarcity multiplier combining the climate baseline with a
// user-set import-dependence slider (0 = self-sufficient, 1 = fully imported).
export function scarcityMultiplier(climate: Climate, importDependence: number): number {
  const dependence = Math.max(0, Math.min(1, importDependence))
  return Number((climate.scarcityBase * (0.7 + 0.6 * dependence)).toFixed(2))
}

export type Ranking = {
  crop: CatalogCrop
  suitability: number
  scarcity: number
  marginPerM2: number
  score: number
}

export function rankCrops(crops: CatalogCrop[], climate: Climate, importDependence: number): Ranking[] {
  const scarcity = scarcityMultiplier(climate, importDependence)
  return crops.map(crop => {
    const suitability = climateSuitability(crop, climate)
    const marginPerM2 = (crop.pricePerKg - crop.costPerKg) * crop.yieldPerM2
    const score = marginPerM2 * suitability * scarcity
    return {
      crop,
      suitability,
      scarcity,
      marginPerM2: Number(marginPerM2.toFixed(1)),
      score: Number(score.toFixed(1)),
    }
  }).sort((a, b) => b.score - a.score)
}
