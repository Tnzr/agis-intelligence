export type GeometryInputs = {
  roomWidth: number
  roomLength: number
  roomHeight: number
  rackWidth: number
  rackLength: number
  aisleWidth: number
  tierSpacing: number
  lowerClearance: number
  upperClearance: number
}

export type CostInputs = {
  rackFrameCost: number
  tierEquipmentCost: number
  rackInstallLabor: number
  controlsCost: number
  energyPerCubicMeter: number
  laborPerGrowingM2: number
  maintenanceRate: number
}

export type CropAssumption = {
  id: string
  name: string
  allocation: number
  yieldPerM2: number
  pricePerKg: number
  costPerKg: number
}

export const defaultGeometry: GeometryInputs = {
  roomWidth: 10,
  roomLength: 8,
  roomHeight: 4,
  rackWidth: 1.2,
  rackLength: 2.4,
  aisleWidth: 0.8,
  tierSpacing: 0.55,
  lowerClearance: 0.5,
  upperClearance: 0.3,
}

export const defaultCosts: CostInputs = {
  rackFrameCost: 160,
  tierEquipmentCost: 90,
  rackInstallLabor: 120,
  controlsCost: 450,
  energyPerCubicMeter: 6,
  laborPerGrowingM2: 4,
  maintenanceRate: 5,
}

export const defaultCrops: CropAssumption[] = [
  { id: 'lettuce', name: 'Lettuce', allocation: 40, yieldPerM2: 45, pricePerKg: 2.5, costPerKg: 1.0 },
  { id: 'basil', name: 'Basil', allocation: 20, yieldPerM2: 30, pricePerKg: 6.0, costPerKg: 2.0 },
  { id: 'tomato', name: 'Tomato', allocation: 25, yieldPerM2: 50, pricePerKg: 1.8, costPerKg: 0.8 },
  { id: 'strawberry', name: 'Strawberry', allocation: 15, yieldPerM2: 20, pricePerKg: 4.0, costPerKg: 1.8 },
]

const positive = (value: number) => Number.isFinite(value) && value > 0 ? value : 0
const nonnegative = (value: number) => Number.isFinite(value) && value > 0 ? value : 0
const fitEpsilon = 1e-9

function modulesAlong(room: number, module: number, aisle: number) {
  room = positive(room)
  module = positive(module)
  aisle = nonnegative(aisle)
  if (!room || !module) return 0
  return Math.floor((room + aisle + fitEpsilon) / (module + aisle))
}

export function calculateProfitability(geometry: GeometryInputs, costs: CostInputs, crops: CropAssumption[]) {
  const roomWidth = positive(geometry.roomWidth)
  const roomLength = positive(geometry.roomLength)
  const roomHeight = positive(geometry.roomHeight)
  const rackWidth = positive(geometry.rackWidth)
  const rackLength = positive(geometry.rackLength)
  const tierSpacing = positive(geometry.tierSpacing)
  const across = modulesAlong(roomWidth, rackWidth, nonnegative(geometry.aisleWidth))
  const along = modulesAlong(roomLength, rackLength, nonnegative(geometry.aisleWidth))
  const rackCount = across * along
  const verticalSpace = Math.max(0, roomHeight - nonnegative(geometry.lowerClearance) - nonnegative(geometry.upperClearance))
  const tiers = tierSpacing ? Math.floor(verticalSpace / tierSpacing + fitEpsilon) : 0
  const rackArea = rackWidth * rackLength
  const growingArea = rackCount * tiers * rackArea
  const floorArea = roomWidth * roomLength
  const volume = floorArea * roomHeight

  const capex = rackCount * (
    nonnegative(costs.rackFrameCost) +
    nonnegative(costs.rackInstallLabor) +
    nonnegative(costs.tierEquipmentCost) * tiers
  ) + nonnegative(costs.controlsCost)

  const allocationTotal = crops.reduce((total, crop) => total + nonnegative(crop.allocation), 0)
  const cropResults = crops.map(crop => {
    const share = allocationTotal ? nonnegative(crop.allocation) / allocationTotal : 0
    const harvestKg = growingArea * share * nonnegative(crop.yieldPerM2)
    const revenue = harvestKg * nonnegative(crop.pricePerKg)
    const variableCost = harvestKg * nonnegative(crop.costPerKg)
    return { ...crop, share, harvestKg, revenue, variableCost, margin: revenue - variableCost }
  })

  const revenue = cropResults.reduce((total, crop) => total + crop.revenue, 0)
  const variableCost = cropResults.reduce((total, crop) => total + crop.variableCost, 0)
  const harvestKg = cropResults.reduce((total, crop) => total + crop.harvestKg, 0)
  const energyCost = volume * nonnegative(costs.energyPerCubicMeter)
  const laborCost = growingArea * nonnegative(costs.laborPerGrowingM2)
  const maintenanceCost = capex * nonnegative(costs.maintenanceRate) / 100
  const operatingCost = variableCost + energyCost + laborCost + maintenanceCost
  const operatingProfit = revenue - operatingCost

  return {
    across,
    along,
    rackCount,
    tiers,
    rackArea,
    growingArea,
    floorArea,
    volume,
    growingAreaPerM3: volume ? growingArea / volume : 0,
    capex,
    cropResults,
    allocationTotal,
    harvestKg,
    revenue,
    variableCost,
    energyCost,
    laborCost,
    maintenanceCost,
    operatingCost,
    operatingProfit,
    profitPerM3: volume ? operatingProfit / volume : 0,
    profitPerFloorM2: floorArea ? operatingProfit / floorArea : 0,
    revenuePerM3: volume ? revenue / volume : 0,
    paybackYears: operatingProfit > 0 ? capex / operatingProfit : Infinity,
  }
}
