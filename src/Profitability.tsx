import { useMemo, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { Boxes, Calculator, CircleAlert, DollarSign, Leaf, Ruler, TrendingUp } from 'lucide-react'
import { dollars, number } from './CoverageStats.tsx'
import { calculateProfitability, type CostInputs, type CropAssumption, type GeometryInputs } from './profitability.ts'

type NumberInputProps = {
  label: string
  value: number
  set: (value: number) => void
  unit: string
  step?: number
  min?: number
}

function NumberInput({ label, value, set, unit, step = 0.1, min = 0 }: NumberInputProps) {
  return <label className="calc-input"><span>{label}<small>{unit}</small></span><input type="number" min={min} step={step} value={value} onChange={event => set(event.target.valueAsNumber || 0)} /></label>
}

function InputGroup({ title, children }: { title: string; children: ReactNode }) {
  return <fieldset className="calc-group"><legend>{title}</legend><div>{children}</div></fieldset>
}

export function ProfitabilityView({ geometry, setGeometry, costs, setCosts, crops, setCrops }: {
  geometry: GeometryInputs
  setGeometry: Dispatch<SetStateAction<GeometryInputs>>
  costs: CostInputs
  setCosts: Dispatch<SetStateAction<CostInputs>>
  crops: CropAssumption[]
  setCrops: Dispatch<SetStateAction<CropAssumption[]>>
}) {
  const model = useMemo(() => calculateProfitability(geometry, costs, crops), [geometry, costs, crops])
  const allocationMismatch = Math.abs(model.allocationTotal - 100) > 0.01

  function geometrySetter(key: keyof GeometryInputs) {
    return (value: number) => setGeometry(current => ({ ...current, [key]: value }))
  }
  function costSetter(key: keyof CostInputs) {
    return (value: number) => setCosts(current => ({ ...current, [key]: value }))
  }
  function cropSetter(index: number, key: keyof Omit<CropAssumption, 'id' | 'name'>) {
    return (value: number) => setCrops(current => current.map((crop, cropIndex) => cropIndex === index ? { ...crop, [key]: value } : crop))
  }

  const geometryInputs: [keyof GeometryInputs, string, string, number?][] = [
    ['roomWidth', 'Room width', 'm'], ['roomLength', 'Room length', 'm'], ['roomHeight', 'Room height', 'm'],
    ['rackWidth', 'Rack width', 'm'], ['rackLength', 'Rack length', 'm'], ['aisleWidth', 'Aisle / rack gap', 'm'],
    ['tierSpacing', 'Vertical tier spacing', 'm', 0.05], ['lowerClearance', 'Bottom clearance', 'm', 0.05], ['upperClearance', 'Top clearance', 'm', 0.05],
  ]
  const costInputs: [keyof CostInputs, string, string, number?][] = [
    ['rackFrameCost', 'Rack frame', '$ / rack', 10], ['tierEquipmentCost', 'Hydroponic equipment', '$ / tier', 10],
    ['rackInstallLabor', 'Installation labor', '$ / rack', 10], ['controlsCost', 'Controls & sensors', '$ / room', 10],
    ['energyPerCubicMeter', 'Energy & climate', '$ / m³ / year', 0.5], ['laborPerGrowingM2', 'Labor', '$ / growing m² / year', 0.5],
    ['maintenanceRate', 'Maintenance', '% of capex / year', 0.5],
  ]

  return <section className="card detail-card profitability-card" aria-labelledby="profitability-title">
    <div className="panel-heading"><div><div className="eyebrow"><Calculator size={16} /> Cubic-volume economics</div><h2 id="profitability-title">Profitability by room volume</h2><p>Estimate rack layout, installation cost, operating cost, and profit for a room. Every number below is an editable modeled estimate, not a field-validated quote.</p></div><span className="badge neutral"><CircleAlert size={13} /> Editable modeled estimates</span></div>

    <div className="profit-grid">
      <div className="calc-inputs">
        <InputGroup title="Room and rack layout">
          {geometryInputs.map(([key, label, unit, step]) => <NumberInput key={key} label={label} value={geometry[key]} set={geometrySetter(key)} unit={unit} step={step} />)}
        </InputGroup>
        <InputGroup title="Installation and operating assumptions">
          {costInputs.map(([key, label, unit, step]) => <NumberInput key={key} label={label} value={costs[key]} set={costSetter(key)} unit={unit} step={step} />)}
        </InputGroup>
      </div>

      <div className="calc-results" aria-live="polite">
        <article><span className="icon-chip"><Boxes size={19} /></span><div><div className="stat-label">Rack layout</div><strong>{number(model.rackCount)} racks × {number(model.tiers)} tiers</strong><p>{model.across} across × {model.along} along · {number(model.growingArea, 1)} m² growing area in {number(model.volume, 1)} m³</p></div></article>
        <article><span className="icon-chip"><Ruler size={19} /></span><div><div className="stat-label">Cubic intensity</div><strong>{number(model.growingAreaPerM3, 2)} m²/m³</strong><p>Growing area created per cubic metre of room volume</p></div></article>
        <article><span className="icon-chip"><TrendingUp size={19} /></span><div><div className="stat-label">Operating profit / volume</div><strong>{dollars(model.profitPerM3)} / m³·yr</strong><p>{dollars(model.profitPerFloorM2)} per m² of floor area per year</p></div></article>
        <article><span className="icon-chip"><DollarSign size={19} /></span><div><div className="stat-label">Installation & payback</div><strong>{dollars(model.capex)}</strong><p>{Number.isFinite(model.paybackYears) ? number(model.paybackYears, 1) + ' year simple payback' : 'No payback at current margins'}</p></div></article>
      </div>
    </div>

    <div className="crop-panel">
      <div className="crop-heading"><div><div className="eyebrow"><Leaf size={16} /> Crop assumptions</div><h3>Editable crop mix</h3><p>Allocations are normalized if they do not total 100%. Prices, yields, and variable costs are placeholders for scenario modeling only.</p></div>{allocationMismatch && <span className="badge neutral">Crop allocations total {number(model.allocationTotal, 1)}%</span>}</div>
      <div className="table-wrap crop-table-wrap"><table className="crop-table"><thead><tr><th>Crop</th><th>Allocation</th><th>Yield</th><th>Price</th><th>Variable cost</th><th>Harvest</th><th>Revenue</th><th>Margin</th></tr></thead><tbody>
        {model.cropResults.map((crop, index) => <tr key={crop.id}>
          <th>{crop.name}</th>
          <td><label className="sr-only">{crop.name} allocation percent</label><input type="number" min="0" step="1" value={crop.allocation} onChange={event => cropSetter(index, 'allocation')(event.target.valueAsNumber || 0)} /> %</td>
          <td><label className="sr-only">{crop.name} yield kg per square metre per year</label><input type="number" min="0" step="1" value={crop.yieldPerM2} onChange={event => cropSetter(index, 'yieldPerM2')(event.target.valueAsNumber || 0)} /> kg/m²·yr</td>
          <td><label className="sr-only">{crop.name} price dollars per kg</label><input type="number" min="0" step="0.1" value={crop.pricePerKg} onChange={event => cropSetter(index, 'pricePerKg')(event.target.valueAsNumber || 0)} /> $/kg</td>
          <td><label className="sr-only">{crop.name} variable cost dollars per kg</label><input type="number" min="0" step="0.1" value={crop.costPerKg} onChange={event => cropSetter(index, 'costPerKg')(event.target.valueAsNumber || 0)} /> $/kg</td>
          <td>{number(crop.harvestKg)} kg/yr</td><td>{dollars(crop.revenue)}</td><td>{dollars(crop.margin)}</td>
        </tr>)}
      </tbody></table></div>
    </div>

    <div className="economics-summary">
      <div><span>Annual revenue</span><strong>{dollars(model.revenue)}</strong><small>{dollars(model.revenuePerM3)} / m³·yr</small></div>
      <div><span>Annual operating cost</span><strong>{dollars(model.operatingCost)}</strong><small>Crop {dollars(model.variableCost)} · energy {dollars(model.energyCost)} · labor {dollars(model.laborCost)} · maintenance {dollars(model.maintenanceCost)}</small></div>
      <div><span>Annual operating profit</span><strong className={model.operatingProfit < 0 ? 'loss' : undefined}>{dollars(model.operatingProfit)}</strong><small>Before financing, taxes, depreciation, rent, packaging, distribution, and crop loss</small></div>
    </div>

    <details className="impact-details"><summary>Calculation method and modeling limits</summary>
      <p>Racks along each horizontal dimension use floor((room dimension + aisle gap) ÷ (rack dimension + aisle gap)). Vertical tiers use floor((room height − top and bottom clearances) ÷ tier spacing). Growing area is racks × tiers × rack footprint; cubic intensity is growing area ÷ room volume.</p>
      <p>Installation cost is rack frame + installation labor + per-tier hydroponic equipment for every rack, plus room controls and sensors. Operating cost combines crop variable cost, energy and climate per cubic metre, labor per growing square metre, and maintenance as a share of installation cost.</p>
      <p>Annual harvest uses the normalized crop allocation × growing area × yield. Simple payback is installation cost ÷ annual operating profit. These placeholder values exclude rent, financing, taxes, depreciation, packaging, distribution, post-harvest loss, downtime, local regulation, and market access. They are editable scenario inputs, not field-validated quotations or agronomic recommendations.</p>
    </details>
  </section>
}
