import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { CircleAlert } from 'lucide-react'
import { portfolioSuitability, type CatalogCrop } from './crops.ts'
import { onLand, type Land } from './land.ts'

type Mode = 'open-field' | 'greenhouse'

function colorFor(score: number) {
  if (score <= 0) return '#d8d3c8'
  if (score < 0.4) return '#e5c98f'
  if (score < 0.75) return '#a9c47e'
  return '#4f8a54'
}

export function SuitabilityMap({ crops }: { crops: { tempMin: number; tempMax: number; frost?: boolean; name: string }[] }) {
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map>(null)
  const grid = useRef<L.LayerGroup>(null)
  const [mode, setMode] = useState<Mode>('greenhouse')
  const land = useRef<Land | undefined>(undefined)
  const [, setLandVersion] = useState(0)

  useEffect(() => {
    if (!container.current) return
    const instance = L.map(container.current, {
      minZoom: 0.5, maxZoom: 5, zoomSnap: 0.25, scrollWheelZoom: false,
      maxBounds: [[-85, -180], [85, 180]], attributionControl: false,
    }).setView([18, 0], container.current.clientWidth < 520 ? 0.5 : 1)
    L.control.attribution({
      prefix: '<a href="https://leafletjs.com/" target="_blank" rel="noopener noreferrer">Leaflet</a>',
    }).addTo(instance)
    fetch('/world-land.json')
      .then(response => response.ok ? response.json() : Promise.reject(new Error('land unavailable')))
      .then((landData: Land) => {
        land.current = landData
        setLandVersion(version => version + 1)
        L.geoJSON(landData, {
          attribution: '<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a>',
          interactive: false,
          style: { color: '#c3cdb9', fillColor: '#f2f4ec', weight: 0.6, fillOpacity: 1 },
        }).addTo(instance).bringToBack()
      })
      .catch(() => undefined)
    grid.current = L.layerGroup().addTo(instance)
    map.current = instance
    const resize = new ResizeObserver(() => instance.invalidateSize({ pan: false }))
    resize.observe(container.current)
    return () => {
      resize.disconnect()
      instance.remove()
      map.current = null
      grid.current = null
    }
  }, [])

  const cells = useMemo(() => {
    if (!crops.length) return []
    const result: { lat: number; lon: number; score: number }[] = []
    for (let lat = -56; lat <= 72; lat += 4) {
      for (let lon = -180; lon < 180; lon += 4) {
        const score = portfolioSuitability(crops, lat, mode === 'greenhouse')
        if (score <= 0.02) continue
        if (land.current) {
          const samples = [[lat, lon + 2], [lat - 1, lon + 1], [lat + 1, lon + 3], [lat - 1, lon + 3], [lat + 1, lon + 1]]
          if (!samples.some(([sampleLat, sampleLon]) => onLand(sampleLat, sampleLon, land.current!))) continue
        }
        result.push({ lat, lon, score })
      }
    }
    return result
  }, [crops, mode, land.current])

  useEffect(() => {
    const group = grid.current
    if (!group) return
    group.clearLayers()
    for (const cell of cells) {
      L.rectangle([[cell.lat - 2, cell.lon], [cell.lat + 2, cell.lon + 4]], {
        stroke: false,
        fillColor: colorFor(cell.score),
        fillOpacity: 0.42,
        interactive: false,
      }).addTo(group)
    }
  }, [cells])

  return <div className="suitability">
    <div className="suitability-toolbar">
      <div className="scenario-picker" role="group" aria-label="Growing environment">
        <button aria-pressed={mode === 'open-field'} onClick={() => setMode('open-field')}>Open field<strong>unprotected</strong></button>
        <button aria-pressed={mode === 'greenhouse'} onClick={() => setMode('greenhouse')}>With greenhouse<strong>protected</strong></button>
      </div>
      <span className="badge neutral"><CircleAlert size={13} /> Coarse modeled estimate</span>
    </div>
    <div className="world-map suitability-map" ref={container} aria-label="Modeled crop suitability world map" />
    <div className="suitability-key">
      <span><i style={{ background: colorFor(1) }} /> Strong fit</span>
      <span><i style={{ background: colorFor(0.6) }} /> Moderate fit</span>
      <span><i style={{ background: colorFor(0.2) }} /> Marginal</span>
      <span><i style={{ background: colorFor(0) }} /> Poor fit</span>
    </div>
    <p className="fine">Modeled from latitude-based mean temperature against each crop's optimal range. A greenhouse widens the band by buffering cold, frost, wind, insects, and heavy rain. Altitude, humidity, soil, water access, markets, and local microclimate are not modeled; this is not agronomic advice.</p>
  </div>
}
