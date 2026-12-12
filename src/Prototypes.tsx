import { ArrowUpRight, CircleAlert, Cpu, Fan, FlaskConical, ScanEye, Workflow } from 'lucide-react'

const firmware = 'https://github.com/Tnzr/AGIS'

const prototypes = [
  {
    icon: Cpu,
    name: 'Minimal controller prototype',
    stage: 'In development',
    body: 'ESP32 controller reading DHT11 temperature and humidity plus water flow, driving the pump and fan with local PID control and streaming readings over WebSocket. Firmware, sensors, and actuator libraries are open source in the AGIS repository.',
    tags: ['ESP32', 'DHT11', 'Water flow', 'PID control', 'WebSocket'],
  },
  {
    icon: Workflow,
    name: 'GreenPrints control board',
    stage: 'In development',
    body: 'Custom PCB design intended to remove most manual electrical assembly. Schematic and board layout are published under CERN-OHL-P-2.0; the design is not yet a production-validated board.',
    tags: ['Custom PCB', 'Open hardware', 'CERN-OHL-P-2.0'],
  },
  {
    icon: ScanEye,
    name: 'Complete-model vision upgrade',
    stage: 'Concept stage',
    body: 'Upgraded model concept adding computer vision and machine learning for early mycelium-contamination detection and general plant-health monitoring. No validated model exists yet; future pilot data would be collected with consent and data-governance boundaries before any training.',
    tags: ['Computer vision', 'ML concept', 'Plant health'],
  },
  {
    icon: Fan,
    name: 'Hydroponic pilot kits',
    stage: 'Pilot exploration',
    body: 'Affordable pilot-stage hydroponic greenhouse kits are the near-term focus for integration and wholesale exploration with local training, ahead of any custom AGIS hardware deployment. AGIS itself is not yet farmer-installable or deployable.',
    tags: ['Hydroponics', 'Pilot kits', 'Training'],
  },
] as const

export function PrototypesView() {
  return <section className="card detail-card" aria-labelledby="prototypes-title">
    <div className="panel-heading"><div><div className="eyebrow"><FlaskConical size={16} /> Hardware program</div><h2 id="prototypes-title">AGIS prototypes</h2><p>Everything on this page is an in-development prototype or concept from the open-source AGIS project. Nothing shown is a finished, certified, or farmer-installable product.</p></div><span className="badge neutral"><CircleAlert size={13} /> In-development prototypes</span></div>
    <div className="prototype-grid">
      {prototypes.map(({ icon: Icon, name, stage, body, tags }) => <article key={name}>
        <span className="icon-chip"><Icon size={19} /></span>
        <div><h3>{name}</h3><span className="badge neutral prototype-stage">{stage}</span><p>{body}</p>
          <ul>{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        </div>
      </article>)}
    </div>
    <p className="fine prototype-note">Firmware, sensor, actuator, and algorithm libraries are MIT-licensed and hardware designs are CERN-OHL-P-2.0 in the <a href={firmware} target="_blank" rel="noopener noreferrer">AGIS repository <ArrowUpRight size={13} /></a>. A future crowdfunding campaign is a possibility being explored, not a launched or guaranteed campaign.</p>
  </section>
}
