import { useEffect, useMemo, useRef, useState, type Dispatch, type FormEvent, type ReactNode, type SetStateAction } from 'react'
import { Boxes, Calculator, CircleAlert, DollarSign, Leaf, Map as MapIcon, Plus, Ruler, Search, Sparkles, Trash2, TrendingUp } from 'lucide-react'
import { dollars, number } from './CoverageStats.tsx'
import { calculateProfitability, type CostInputs, type CropAssumption, type GeometryInputs } from './profitability.ts'
import { findCrop, portfolios, portfolioCrops, researchCrop, searchCatalog, type CatalogCrop } from './crops.ts'
import { SuitabilityMap } from './SuitabilityMap.tsx'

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

export type ManagedCrop = CropAssumption & { tempMin?: number; tempMax?: number; frost?: boolean; source?: string }

function CropAdder({ crops, setCrops }: {
  crops: ManagedCrop[]
  setCrops: Dispatch<SetStateAction<ManagedCrop[]>>
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const controller = useRef<AbortController>(null)
  useEffect(() => () => controller.current?.abort(), [])
  const matches = useMemo(() => searchCatalog(query).filter(crop => !crops.some(existing => existing.id === crop.id)), [query, crops])
  const exact = findCrop(query)

  function addFromCatalog(crop: CatalogCrop) {
    setCrops(current => current.some(existing => existing.id === crop.id) ? current : [...current, {
      id: crop.id, name: crop.name, allocation: 10,
      yieldPerM2: crop.yieldPerM2, pricePerKg: crop.pricePerKg, costPerKg: crop.costPerKg,
      tempMin: crop.tempMin, tempMax: crop.tempMax, frost: crop.frost, source: crop.source ?? 'catalog',
    }])
    setQuery('')
    setOpen(false)
    setStatus('')
  }

  async function research(event: FormEvent) {
    event.preventDefault()
    const name = query.trim()
    if (!name) return
    if (exact) return addFromCatalog(exact)
    controller.current?.abort()
    const request = new AbortController()
    controller.current = request
    setBusy(true)
    setStatus('Researching "' + name + '" with AI…')
    try {
      const crop = await researchCrop(name, request.signal)
      setBusy(false)
      setStatus('')
      addFromCatalog(crop)
    } catch {
      if (!request.signal.aborted) {
        setBusy(false)
        setStatus('AI crop research is unavailable right now. You can add the crop manually with placeholder values and edit every number.')
      }
    }
  }

  function addManual() {
    const name = query.trim()
    if (!name) return
    const id = 'custom-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50)
    if (crops.some(crop => crop.id === id)) return setStatus('That crop is already in your mix.')
    setCrops(current => [...current, {
      id, name, allocation: 10, yieldPerM2: 10, pricePerKg: 5, costPerKg: 2.5,
      tempMin: 18, tempMax: 26, frost: false, source: 'custom',
    }])
    setQuery('')
    setOpen(false)
    setStatus('')
  }

  return <div className="crop-adder">
    <form className="search-form" onSubmit={research}>
      <label className="sr-only" htmlFor="crop-search">Add a crop</label>
      <Search size={16} />
      <input id="crop-search" placeholder="Add any crop — type to search the catalog" value={query} autoComplete="off"
        onChange={event => { setQuery(event.target.value); setOpen(true); setStatus('') }}
        onFocus={() => setOpen(true)} onBlur={event => { if (!event.currentTarget.form?.parentElement?.contains(event.relatedTarget as Node)) setOpen(false) }} />
      {query.trim() && !exact
        ? <button type="submit" disabled={busy}><Sparkles size={13} /> {busy ? 'Researching…' : 'Research with AI'}</button>
        : <button type="submit" disabled={!exact || busy}>Add</button>}
    </form>
    {open && query.trim().length > 0 && matches.length > 0 && <ul className="search-results crop-results">
      {matches.map(crop => <li key={crop.id}><button type="button" onMouseDown={event => event.preventDefault()} onClick={() => addFromCatalog(crop)}>
        <Plus size={16} /><span>{crop.name}<small>{crop.category} · est. {crop.yieldPerM2} kg/m²·yr · ${crop.pricePerKg}/kg</small></span>
      </button></li>)}
    </ul>}
    {open && query.trim().length > 1 && !exact && matches.length === 0 && <ul className="search-results crop-results">
      <li><button type="button" onMouseDown={event => event.preventDefault()} onClick={addManual}><Plus size={16} /><span>Add "{query.trim()}" manually<small>Placeholder values you edit yourself</small></span></button></li>
    </ul>}
    {status && <p className="fine search-status" role="status">{status}</p>}
  </div>
}

export function ProfitabilityView({ geometry, setGeometry, costs, setCosts, crops, setCrops }: {
  geometry: GeometryInputs
  setGeometry: Dispatch<SetStateAction<GeometryInputs>>
  costs: CostInputs
  setCosts: Dispatch<SetStateAction<CostInputs>>
  crops: ManagedCrop[]
  setCrops: Dispatch<SetStateAction<ManagedCrop[]>>
}) {
  const model = useMemo(() => calculateProfitability(geometry, costs, crops), [geometry, costs, crops])
  const allocationMismatch = Math.abs(model.allocationTotal - 100) > 0.01
  const [activePortfolio, setActivePortfolio] = useState('')

  function geometrySetter(key: keyof GeometryInputs) {
    return (value: number) => setGeometry(current => ({ ...current, [key]: value }))
  }
  function costSetter(key: keyof CostInputs) {
    return (value: number) => setCosts(current => ({ ...current, [key]: value }))
  }
  function cropSetter(index: number, key: keyof Omit<CropAssumption, 'id' | 'name'>) {
    return (value: number) => setCrops(current => current.map((crop, cropIndex) => cropIndex === index ? { ...crop, [key]: value } : crop))
  }
  function removeCrop(index: number) {
    setCrops(current => current.filter((_, cropIndex) => cropIndex !== index))
  }
  function applyPortfolio(id: string) {
    setActivePortfolio(id)
    const portfolio = portfolios.find(item => item.id === id)
    if (!portfolio) return
    setCrops(portfolioCrops(portfolio).map(crop => ({
      id: crop.id, name: crop.name, allocation: crop.allocation,
      yieldPerM2: crop.yieldPerM2, pricePerKg: crop.pricePerKg, costPerKg: crop.costPerKg,
      tempMin: crop.tempMin, tempMax: crop.tempMax, frost: crop.frost, source: 'catalog',
    })))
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

  const selectedPortfolio = portfolios.find(item => item.id === activePortfolio)

  return <section className="card detail-card profitability-card" aria-labelledby="profitability-title">
    <div className="panel-heading"><div><div className="eyebrow"><Calculator size={16} /> Cubic-volume economics</div><h2 id="profitability-title">Profitability by room volume</h2><p>Estimate rack layout, installation cost, operating cost, and profit for a room. Every number below is an editable modeled estimate, not a field-validated quote.</p></div><span className="badge neutral"><CircleAlert size={13} /> Editable modeled estimates</span></div>

    <div className="portfolio-panel">
      <div className="eyebrow"><Leaf size={16} /> Crop portfolios by nutritional demand</div>
      <p className="fine">Preset groupings bundle crops by nutrition profile. Picking one replaces the crop mix below; every value stays editable.</p>
      <div className="portfolio-picker" role="group" aria-label="Crop portfolio presets">
        {portfolios.map(portfolio => <button key={portfolio.id} aria-pressed={activePortfolio === portfolio.id} onClick={() => applyPortfolio(portfolio.id)}>
          {portfolio.name}<strong>{portfolio.entries.length} crops</strong>
        </button>)}
      </div>
      {selectedPortfolio && <p className="fine portfolio-rationale">{selectedPortfolio.rationale} Nutrition focus: {selectedPortfolio.nutrition.join(', ')}. Modeled estimates only — not dietary or agronomic advice.</p>}
    </div>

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
      <div className="crop-heading"><div><div className="eyebrow"><Leaf size={16} /> Crop assumptions</div><h3>Editable crop mix</h3><p>Allocations are normalized if they do not total 100%. Prices, yields, and variable costs are placeholders for scenario modeling only. AI-researched crops are unverified modeled estimates — review every number.</p></div>{allocationMismatch && <span className="badge neutral">Crop allocations total {number(model.allocationTotal, 1)}%</span>}</div>
      <CropAdder crops={crops} setCrops={setCrops} />
      <div className="table-wrap crop-table-wrap"><table className="crop-table"><thead><tr><th>Crop</th><th>Allocation</th><th>Yield</th><th>Price</th><th>Variable cost</th><th>Harvest</th><th>Revenue</th><th>Margin</th><th><span className="sr-only">Remove</span></th></tr></thead><tbody>
        {model.cropResults.map((crop, index) => <tr key={crop.id}>
          <th>{crop.name}{(crops[index]?.source === 'ai-researched') && <span className="badge neutral crop-source">AI estimate</span>}{(crops[index]?.source === 'custom') && <span className="badge neutral crop-source">Custom</span>}</th>
          <td><input aria-label={`${crop.name} allocation percent`} type="number" min="0" step="1" value={crop.allocation} onChange={event => cropSetter(index, 'allocation')(event.target.valueAsNumber || 0)} /> %</td>
          <td><input aria-label={`${crop.name} yield kg per square metre per year`} type="number" min="0" step="1" value={crop.yieldPerM2} onChange={event => cropSetter(index, 'yieldPerM2')(event.target.valueAsNumber || 0)} /> kg/m²·yr</td>
          <td><input aria-label={`${crop.name} price dollars per kg`} type="number" min="0" step="0.1" value={crop.pricePerKg} onChange={event => cropSetter(index, 'pricePerKg')(event.target.valueAsNumber || 0)} /> $/kg</td>
          <td><input aria-label={`${crop.name} variable cost dollars per kg`} type="number" min="0" step="0.1" value={crop.costPerKg} onChange={event => cropSetter(index, 'costPerKg')(event.target.valueAsNumber || 0)} /> $/kg</td>
          <td>{number(crop.harvestKg)} kg/yr</td><td>{dollars(crop.revenue)}</td><td>{dollars(crop.margin)}</td>
          <td><button className="crop-remove" aria-label={`Remove ${crop.name}`} onClick={() => removeCrop(index)}><Trash2 size={14} /></button></td>
        </tr>)}
      </tbody></table></div>
    </div>

    <div className="crop-panel suitability-panel">
      <div className="crop-heading"><div><div className="eyebrow"><MapIcon size={16} /> Suitability simulation</div><h3>Where this crop mix fits</h3><p>A coarse world map of where the selected crops could grow in the open field versus inside a protective greenhouse, based only on temperature bands.</p></div></div>
      <SuitabilityMap crops={crops.filter((crop): crop is ManagedCrop & { tempMin: number; tempMax: number } => crop.allocation > 0 && typeof crop.tempMin === 'number' && typeof crop.tempMax === 'number')} />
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
      <p>Crop catalog values and portfolio groupings are modeled estimates drafted with AI assistance. Crops researched on demand through the in-app AI lookup are unverified estimates and must be checked against local agronomic and market data before any real decision.</p>
    </details>
  </section>
}
