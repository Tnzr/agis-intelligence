import { useEffect, useRef, useState } from 'react'
import { CircleAlert, Container, Cpu, HardDrive, Laptop, Network, Plug, Radio, ScanEye, Server } from 'lucide-react'
import { parseFrame, simulateFrame, type Reading } from './model.ts'

const intro = 'AGIS aims to be an ecosystem-agnostic, modular, open-source stack running on ESP32, Arduino, Raspberry Pi Zero/4, Jetson Nano, and more — some devices as sensor hubs, others as edge computing. Each greenhouse gets a central hub, ideally several for resilience, running AGIS via Docker containers or a full Linux OS image. That image is installable on any cheap repurposed laptop.'
const disclaimer = 'Interactive prototype demo with simulated telemetry; not real hardware unless explicitly configured.'

type DeviceClass = {
  id: string
  name: string
  icon: typeof Cpu
  role: string
  layer: 'sensor' | 'edge' | 'hub'
  detail: string
}

const deviceClasses: DeviceClass[] = [
  { id: 'esp32', name: 'ESP32 sensor hub', icon: Radio, role: 'Low-cost sensor hub for local greenhouse telemetry.', layer: 'sensor', detail: 'Runs the open-source AGIS firmware: reads sensors, drives actuators with local PID control, streams WebSocket telemetry.' },
  { id: 'arduino', name: 'Arduino sensor node', icon: Cpu, role: 'Simple sensor node for targeted environmental measurements.', layer: 'sensor', detail: 'Serial or relay-linked auxiliary sensing where Wi-Fi and compute are unnecessary.' },
  { id: 'raspi', name: 'Raspberry Pi gateway/hub', icon: Server, role: 'Local gateway and hub for device coordination.', layer: 'hub', detail: 'Pi Zero or Pi 4 aggregating sensor hubs, buffering offline, and syncing when connectivity returns.' },
  { id: 'jetson', name: 'Jetson Nano edge AI', icon: ScanEye, role: 'Edge AI node for local vision and inference.', layer: 'edge', detail: 'Concept role for future plant-health vision models; no validated model exists yet.' },
  { id: 'laptop', name: 'Repurposed Linux laptop central hub', icon: Laptop, role: 'Central hub and Docker host for AGIS.', layer: 'hub', detail: 'A cheap retired laptop running the AGIS Linux image or Docker containers as the greenhouse’s central computing hub.' },
]

const layerNames = { sensor: 'Sensing layer', edge: 'Edge compute layer', hub: 'Hub layer' } as const

function demoReading(tick: number): Reading | null {
  return parseFrame(JSON.stringify(simulateFrame(tick)))
}

export function DevicesView() {
  const [selected, setSelected] = useState<DeviceClass>(deviceClasses[0])
  const [connected, setConnected] = useState(false)
  const [readings, setReadings] = useState<Reading[]>([])
  const tick = useRef(0)

  useEffect(() => {
    if (!connected) return
    const timer = setInterval(() => {
      const reading = demoReading(tick.current++)
      if (reading) setReadings(previous => [...previous.slice(-5), reading])
    }, 1400)
    return () => clearInterval(timer)
  }, [connected])

  function connect(device: DeviceClass) {
    setSelected(device)
    setReadings([])
    tick.current = 0
    setConnected(true)
  }

  const latest = readings[readings.length - 1]

  return <section className="card detail-card" aria-labelledby="devices-title">
    <div className="panel-heading"><div><div className="eyebrow"><Plug size={16} /> Prototype demo</div><h2 id="devices-title">Device connector</h2><p>{intro}</p></div><span className="badge neutral"><CircleAlert size={13} /> Prototype — simulated telemetry</span></div>
    <p className="fine">{disclaimer} For a real ESP32 stream, use the Telemetry view’s explicit WebSocket connection.</p>

    <div className="device-grid">
      {deviceClasses.map(device => {
        const Icon = device.icon
        return <article key={device.id} className={selected.id === device.id && connected ? 'device-connected' : ''}>
          <span className="icon-chip"><Icon size={19} /></span>
          <div>
            <h3>{device.name}</h3>
            <span className="badge neutral prototype-stage">{layerNames[device.layer]}</span>
            <p><strong>{device.role}</strong> {device.detail}</p>
            <button className="quiet-button device-connect" onClick={() => connect(device)}>
              <Plug size={14} /> {connected && selected.id === device.id ? 'Reconnect (simulated)' : 'Connect (simulated)'}
            </button>
          </div>
        </article>
      })}
    </div>

    {connected && <div className="device-demo" role="status">
      <h3><Network size={16} /> Simulated link — {selected.name}</h3>
      {latest ? <>
        <div className="device-readings">
          <span>Temperature <strong>{latest.temp} °C</strong></span>
          <span>Humidity <strong>{latest.humidity}%</strong></span>
          <span>Flow <strong>{latest.flow} L/min</strong></span>
          <span>Pump duty <strong>{Math.round(latest.pump * 100 / 255)}%</strong></span>
          <span>Fan duty <strong>{Math.round(latest.fan * 100 / 255)}%</strong></span>
        </div>
        <p className="fine">{readings.length} frame{readings.length === 1 ? '' : 's'} received in the AGIS PR&nbsp;#2 telemetry format. {selected.layer === 'hub' ? 'A hub would aggregate frames like these from many sensor hubs.' : selected.layer === 'edge' ? 'An edge node would run inference on streams like these locally.' : 'A sensor hub streams frames like these to its hub.'}</p>
      </> : <p className="fine">Negotiating simulated link…</p>}
    </div>}

    <div className="hub-concept">
      <h3><Container size={16} /> Central hub: containers or a full OS</h3>
      <div className="hub-grid">
        <div><h4><Container size={15} /> Docker containers</h4><p>AGIS services packaged as open containers that run on any Docker host — a Raspberry Pi, a repurposed laptop, or a small server — alongside other workloads.</p></div>
        <div><h4><HardDrive size={15} /> Linux OS image</h4><p>A full Linux operating system image installable on any cheap computer, dedicating it as the greenhouse’s central computing hub. Several hubs per greenhouse are envisioned for resilience.</p></div>
      </div>
      <p className="fine">Both distribution paths are concepts in the project vision; neither is packaged or released yet. Modularity and ecosystem independence are core AGIS principles.</p>
    </div>
  </section>
}
