import { useMemo, useState } from 'react'
import { CircleAlert, LineChart, Thermometer } from 'lucide-react'
import { catalog } from './crops.ts'
import { climates, rankCrops } from './market.ts'

const intro = 'Once AGIS is widely adopted and real data flows in, this view imagines a decentralized, localized commodity market for crops — like a stock market for agriculture. It tracks regional supply and demand to estimate per-region crop profitability, since a vegetable can be worth more in a desert region than where it is abundant. Food sovereignty versus import dependence is part of the picture.'
const disclaimer = 'All rankings are modeled illustrative concepts — not market data or agronomic advice.'

const inputs = [
  { name: 'Climate suitability', text: 'How well a region’s modeled climate matches a crop’s needs.' },
  { name: 'Scarcity/import-dependence multiplier', text: 'Boosts modeled value where local supply is thin and imports dominate.' },
  { name: 'Crop margin × yield', text: 'Modeled per-unit margin times expected yield, estimating regional profitability.' },
]

const money = (value: number) => '$' + value.toLocaleString(undefined, { maximumFractionDigits: 0 })

export function MarketView() {
  const [climateId, setClimateId] = useState('arid')
  const [importDependence, setImportDependence] = useState(0.6)
  const climate = climates.find(item => item.id === climateId) ?? climates[0]
  const rankings = useMemo(() => rankCrops(catalog, climate, importDependence), [climate, importDependence])
  const top = rankings.slice(0, 10)

  return <section className="card detail-card" aria-labelledby="market-title">
    <div className="panel-heading"><div><div className="eyebrow"><LineChart size={16} /> Modeled concept</div><h2 id="market-title">Regional commodity market</h2><p>{intro}</p></div><span className="badge neutral"><CircleAlert size={13} /> Modeled concept — not market data</span></div>

    <div className="market-controls">
      <div className="climate-picker" role="group" aria-label="Climate class">
        {climates.map(item => <button key={item.id} aria-pressed={item.id === climateId} onClick={() => setClimateId(item.id)}><strong>{item.name}</strong><small>mean {item.meanTemp} °C ± {item.swing}</small></button>)}
      </div>
      <p className="fine">{climate.note}</p>
      <label className="dependence-slider"><span>Import dependence (modeled): <strong>{Math.round(importDependence * 100)}%</strong></span>
        <input type="range" min="0" max="1" step="0.05" value={importDependence} onChange={event => setImportDependence(Number(event.target.value))} />
        <small>0% = fully sovereign local supply · 100% = fully import-dependent</small>
      </label>
    </div>

    <div className="crop-table-wrap market-table-wrap"><table className="crop-table market-table">
      <thead><tr><th>#</th><th>Crop</th><th>Climate suitability</th><th>Scarcity ×</th><th>Margin × yield (US$/m²/yr)</th><th>Modeled score</th></tr></thead>
      <tbody>{top.map((row, index) => <tr key={row.crop.id}>
        <td>{index + 1}</td>
        <td>{row.crop.name}</td>
        <td><span className="suitability-meter"><i style={{ width: (row.suitability * 100) + '%' }} /></span> {Math.round(row.suitability * 100)}%</td>
        <td>{row.scarcity}×</td>
        <td>{money(row.marginPerM2)}</td>
        <td>{money(row.score)}</td>
      </tr>)}</tbody>
    </table></div>

    <div className="market-inputs">
      <h3><Thermometer size={16} /> What the model uses</h3>
      <ul>{inputs.map(item => <li key={item.name}><strong>{item.name}:</strong> {item.text}</li>)}</ul>
      <p className="fine">{disclaimer} Catalog prices, costs, and yields are the same editable modeled estimates used in the Profitability view. No live supply, demand, or price data exists yet; a real market would require wide AGIS adoption and participating growers sharing data with consent.</p>
    </div>
  </section>
}
