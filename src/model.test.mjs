import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { onLand } from './land.ts'
import { addLocation, nearestSite, readLocations } from './locations.ts'
import { coverage, demand, parseFrame, pumpMinutes, sampleWeather, simulateFrame, sites } from './model.ts'
import { calculateProfitability, defaultCosts, defaultCrops, defaultGeometry } from './profitability.ts'

test('fallback provides thirty historical days and seven forecast days', () => {
  const weather = sampleWeather(sites[0], new Date('2025-07-01T00:00:00Z'))
  assert.equal(weather.source, 'sample')
  assert.equal(weather.days.filter(day => !day.forecast).length, 30)
  assert.equal(weather.days.filter(day => day.forecast).length, 7)
  assert.equal(weather.days[30].date, '2025-07-01')
  assert.equal(weather.days[36].date, '2025-07-07')
})

test('demand converts outdoor reference ET and pump runtime uses area and capacity', () => {
  assert.equal(demand(0), 0)
  assert.equal(Math.round(demand(4) * 100), 283)
  assert.equal(pumpMinutes(3), 25)
})

test('coverage projects improved forecasts and scales total production and savings', () => {
  const early = coverage(50)
  const late = coverage(5000)
  assert.ok(late.error < early.error && late.error > 6)
  assert.equal(late.water, 100 * early.water)
  assert.ok(late.yieldTonnes > early.yieldTonnes && late.value > early.value)
})

test('wide coverage projects annual drip irrigation, crop, and gross benefit totals', () => {
  const result = coverage(5000)
  assert.equal(result.water, 76500)
  assert.equal(result.yieldTonnes, 10600)
  assert.equal(result.energy, 11475)
  assert.equal(result.co2, 4819.5)
  assert.equal(result.value, 750600)
  assert.equal(result.productivity.toFixed(1), '30.4')
})

test('telemetry maps PR #2 sensor and PWM fields without accepting malformed frames', () => {
  const frame = simulateFrame(4)
  const reading = parseFrame(JSON.stringify(frame))
  assert.equal(reading?.temp, frame.DHT_Sensor[0].value)
  assert.equal(reading?.pump, frame.Actuators.pump_pwm)
  assert.equal(parseFrame('{}'), null)
  assert.equal(parseFrame(JSON.stringify({ ...frame, Actuators: { pump_pwm: 256, fan_pwm: 10 } })), null)
})

test('location lookup reuses nearby built-in sites, not distant points', () => {
  const nairobi = { id: 'geo-nairobi', name: 'Nairobi', region: 'Kenya', lat: -1.286, lon: 36.81 }
  assert.equal(nearestSite(nairobi, sites)?.id, 'nairobi')
  assert.equal(nearestSite({ ...nairobi, lat: -1.4 }, sites), undefined)
})

function withLocationStorage(run) {
  const storage = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      get length() { return storage.size },
      key: index => [...storage.keys()][index] ?? null,
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
  })
  try {
    run()
  } finally {
    delete globalThis.localStorage
  }
}

const oslo = { id: 'oslo', name: 'Oslo', region: 'Norway', lat: 59.91, lon: 10.75 }
const tokyo = { id: 'tokyo', name: 'Tokyo', region: 'Japan', lat: 35.68, lon: 139.69 }

test('saved locations restore both the custom site and the current selection', () => {
  withLocationStorage(() => {
    const custom = [oslo]
    addLocation(oslo, [])
    assert.deepEqual(readLocations(), { custom, selectedId: 'oslo' })
  })
})

test('additions from two views initialized before either saves both survive a reload', () => {
  withLocationStorage(() => {
    const first = readLocations()
    const second = readLocations()
    addLocation(oslo, first.custom)
    addLocation(tokyo, second.custom)
    assert.deepEqual(readLocations(), { custom: [oslo, tokyo], selectedId: 'tokyo' })
  })
})

test('existing saved locations and selection remain available after the storage change', () => {
  withLocationStorage(() => {
    localStorage.setItem('agis-locations-v1', JSON.stringify({ custom: [oslo], selectedId: 'oslo' }))
    assert.deepEqual(readLocations(), { custom: [oslo], selectedId: 'oslo' })
    addLocation(tokyo, readLocations().custom)
    assert.deepEqual(readLocations(), { custom: [oslo, tokyo], selectedId: 'tokyo' })
  })
})

test('bundled land polygons distinguish a city from an open-ocean pin', () => {
  const land = JSON.parse(readFileSync(new URL('../public/world-land.json', import.meta.url), 'utf8'))
  assert.equal(onLand(6.25, -75.56, land), true)
  assert.equal(onLand(-0.25, 90.71, land), false)
})

test('profitability calculator derives rack layout, volume economics, and payback', () => {
  const result = calculateProfitability(defaultGeometry, defaultCosts, defaultCrops)
  assert.equal(result.across, 5)
  assert.equal(result.along, 2)
  assert.equal(result.rackCount, 10)
  assert.equal(result.tiers, 5)
  assert.equal(result.growingArea, 144)
  assert.equal(result.volume, 320)
  assert.equal(result.capex, 7750)
  assert.equal(result.revenue, 16632)
  assert.equal(result.operatingCost.toFixed(1), '9421.1')
  assert.equal(result.operatingProfit.toFixed(1), '7210.9')
  assert.equal(result.profitPerM3.toFixed(2), '22.53')
  assert.equal(result.paybackYears.toFixed(2), '1.07')
})

test('profitability counts racks and tiers at exact decimal fits', () => {
  const exactLength = calculateProfitability({ ...defaultGeometry, roomLength: 5.6 }, defaultCosts, defaultCrops)
  assert.equal(exactLength.along, 2)
  const exactHeight = calculateProfitability({ ...defaultGeometry, roomHeight: 4.1 }, defaultCosts, defaultCrops)
  assert.equal(exactHeight.tiers, 6)
})

test('profitability crop allocations normalize and unusable geometry does not produce area', () => {
  const doubled = defaultCrops.map(crop => ({ ...crop, allocation: crop.allocation * 2 }))
  const baseline = calculateProfitability(defaultGeometry, defaultCosts, defaultCrops)
  const normalized = calculateProfitability(defaultGeometry, defaultCosts, doubled)
  assert.equal(normalized.revenue, baseline.revenue)

  const narrow = calculateProfitability({ ...defaultGeometry, roomWidth: 0.5 }, defaultCosts, defaultCrops)
  assert.equal(narrow.rackCount, 0)
  assert.equal(narrow.growingArea, 0)
  assert.equal(narrow.revenue, 0)
  assert.equal(narrow.operatingProfit, -narrow.energyCost - narrow.maintenanceCost)
})

test('market model ranks crops with suitability and scarcity bounds', async () => {
  const { climates, rankCrops, climateSuitability, scarcityMultiplier } = await import('./market.ts')
  const { catalog } = await import('./crops.ts')
  const arid = climates.find(c => c.id === 'arid')
  const cool = climates.find(c => c.id === 'cool')
  const ranking = rankCrops(catalog, arid, 0.6)
  assert.equal(ranking.length, catalog.length)
  assert.ok(ranking[0].score >= ranking[ranking.length - 1].score)
  for (const row of ranking) {
    assert.ok(row.suitability >= 0 && row.suitability <= 1)
    assert.ok(row.scarcity > 0)
  }
  assert.ok(scarcityMultiplier(arid, 1) > scarcityMultiplier(arid, 0))
  assert.ok(climateSuitability(catalog.find(c => c.id === 'spinach'), cool) >= climateSuitability(catalog.find(c => c.id === 'spinach'), arid) - 0.5)
})
