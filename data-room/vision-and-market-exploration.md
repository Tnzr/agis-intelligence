# AGIS Vision and Market Exploration

**Bryan Garcia Rodriguez · Pioneer Innovations Collective LLC · 2026-12-12**

> **Status boundary:** everything in this document is long-term vision or future
> exploration. None of it is current functionality. AGIS remains pre-pilot:
> firmware is build- and simulation-verified only, no controller has run on
> physical hardware, no pilot partner or field data exists, no market data is
> collected, no AI model exists, and no crop-profitability prediction has been
> validated.

## 1. Mission and human-impact intent

AGIS's mission is to make protected growing infrastructure open, repairable,
and locally operable for growers and communities that commercial greenhouse
vendors often do not serve well. The intended human impact is to reduce the
water, labor, and information burdens of greenhouse production while keeping
control of equipment, records, and adaptation with the people who use the
system.

These are hypotheses to test, not measured outcomes. A pilot would test
whether metered irrigation control saves water and operator time without
reducing marketable yield; later work would test whether local data and
computing infrastructure improve decisions without excluding the growers they
are meant to serve.

## 2. Food sovereignty, sovereign economy, and community empowerment

The long-term vision is not only automation. It is infrastructure for local
and regional food sovereignty:

- **Food sovereignty.** Help communities understand what they produce, what
  they import, where scarcity exists, and which crops are suitable or
  economically meaningful under local conditions.
- **Sovereign economy.** Keep the means of production and adaptation open:
  MIT-licensed software, CERN-OHL-P-2.0 hardware, locally repairable devices,
  open protocols, and no required cloud dependency for control.
- **Community empowerment.** Build deployment around local technicians,
  cooperatives, universities, public institutes, and NGOs so installation,
  maintenance, training, and governance capacity remain in the community.

This framing does not imply that AGIS can create food sovereignty by itself.
It is one possible infrastructure layer; outcomes depend on partners, local
institutions, financing, agronomy, markets, land, water rights, and policy.

## 3. Hardware-agnostic ecosystem vision

The design direction is a modular, open-source ecosystem rather than a single
proprietary device. Firmware and services should be portable across device
classes, with different hardware used for different roles:

| Tier | Example devices | Intended role | Current state |
|---|---|---|---|
| Sensor/actuator hub | ESP32, Arduino-class microcontrollers | Deterministic local control loop, sensor sampling, actuator drive; must operate without network connectivity | ESP32 implementation only; build- and simulation-verified, not hardware-tested |
| Site edge | Raspberry Pi Zero 2 W, Raspberry Pi 4 | Aggregation, local dashboard, store-and-forward, backup, local service host | Not implemented |
| Site compute | Raspberry Pi 4, Jetson Nano, repurposed laptops/desktops | Multi-greenhouse aggregation, local analytics, heavier edge computing where justified | Not implemented; no validated analytics or AI models exist |

Modularity means separating sensor drivers, actuator drivers, control policy,
transport, persistence, and user interfaces behind stable interfaces. That is
a design goal, not a current property: the existing firmware depends on the
Arduino framework and Espressif toolchain. Ecosystem independence should not
be claimed until at least one non-ESP32 port exists and is tested.

Before producing AGIS hardware at scale, the intended path is integration
with technologies growers already use: climate controllers, fertigation and
dosing equipment, pulse and 4-20 mA flow meters, 1-Wire and SDI-12 sensors,
Modbus devices, and MQTT/HTTP endpoints. No such adapter has been built or
validated. Vendor-specific behavior and failure modes are open engineering
risks.

## 4. Greenhouse computing hub and operating-system vision

Each greenhouse or cluster of greenhouses could eventually run a dedicated
central computing hub. Two delivery forms are under consideration:

1. **Containerized services** on a low-cost Linux host, using Docker or a
   comparable container runtime.
2. **A minimal Linux operating-system image** installable on cheap repurposed
   computers, for sites that benefit from dedicated hardware rather than
   sharing a personal computer.

The hub concept includes local authentication, offline-first operation,
encrypted storage and backups, signed updates with rollback, read-only system
partitions where practical, watchdogs, graceful degradation when sensors or
network access fail, and operation through multi-day connectivity outages.
Larger or resilience-critical sites could run more than one hub, but the
replication and conflict-resolution design is unresolved.

The web application is the intended management surface for this layer. Any AI
component is speculative: no AI model exists in AGIS today, none is in the
irrigation loop, and any future model would be evaluated only after the
control, consent, and data layers are validated. AI would remain outside
water-control decisions unless separately validated and reviewed.

## 5. Regional commodity-market intelligence vision

After broad adoption and consented data acquisition, AGIS could explore a
localized, decentralized agricultural commodity-market layer: an
exchange-like intelligence and coordination system for regional supply and
demand rather than a conventional centralized commodity market.

Possible outputs, all future and unvalidated, include:

- Regional supply and demand estimates by crop and season.
- Scarcity, import-dependence, shipping, and substitution context.
- Modeled crop-profitability rankings for a region, with input dates,
  assumptions, and uncertainty ranges.
- Food-sovereignty views that prioritize local staple supply and reduced
  import exposure, rather than profit alone.
- Planning signals that help a grower compare candidate crops when growing
  for profit.

The word "market" here requires caution. AGIS has no exchange, no market
price collection, no transaction system, no clearing mechanism, no custody,
and no validated forecasting model. Depending on jurisdiction and scope, a
transactional market could raise financial, commodity, competition,
agricultural-advice, consumer-protection, or platform-regulation questions.
The initial exploration should therefore be limited to intelligence and
planning, not trading.

## 6. Required market-design safeguards

Before any regional ranking or market feature could be offered, the following
constraints would need to be implemented and reviewed:

- **Modeled, not predicted.** Every output must show methodology,
  assumptions, input provenance, input dates, and uncertainty. No output may
  be presented as guaranteed profitability.
- **Aggregation only.** No farm-identifiable data in rankings. A minimum
  cohort size per region and crop is required before a statistic is
  published.
- **Consent and withdrawal.** Operational telemetry consent must be separate
  from consent for aggregation, research, market analysis, or any external
  sharing.
- **No coerced data sharing.** A grower must be able to use irrigation control
  and local records without joining a market-intelligence program.
- **Fair-access design.** No pay-to-rank. Ranking criteria and material
  conflicts of interest must be published. Features must remain usable for
  low-connectivity and low-resource growers, not only buyers or larger farms.
- **Manipulation and over-planting review.** Publishing profitable-crop
  rankings can itself change behavior. Coordinated over-planting, buyer
  coordination, and feedback loops must be modeled before release.
- **Human review.** Planting-affecting recommendations should pass through a
  qualified agronomist, extension partner, or local institution, with an
  appeal path.
- **External price-data humility.** AGIS does not collect market prices.
  Regional price series from agencies, cooperatives, or market information
  systems have accuracy, latency, coverage, and political-economy limitations
  that must be disclosed.

## 7. Consent and data-governance baseline

The following policy baseline is proposed and must be written, reviewed, and
tested before any expansion beyond a pilot:

- Purpose limitation and granular opt-in per data type.
- Withdrawal and deletion on request, with defined retention limits.
- Local ownership options: data controlled by the grower, cooperative, or
  partner organization where feasible.
- No sale or licensing of farm-level data.
- Access control, audit logging, encryption in transit and at rest where the
  hub layer exists, and published subprocessors or hosting locations if any.
- Cross-border transfer only where lawful and agreed.
- A data protection impact assessment and ethics review before pilot data
  collection.
- A governance body with grower representation before regional aggregation or
  market intelligence is tested.
- Published policy versions and change logs.

## 8. Adoption gates for future tracks

The pilot roadmap in `development-status.md` is the only near-term path. The
future tracks below are deliberately gated and currently unscheduled. No gate
is met beyond the existing build/simulation baseline.

| Gate | Track | Entry criteria | Exit evidence required |
|---|---|---|---|
| G0 | Hardware bench validation | Current firmware build | Bench report covering uptime, flow accuracy, fault handling, and power-loss behavior with real pump, fan, DHT, and flow meter |
| G1 | Single-site pilot | G0 passed; signed partner letter of intent; ethics and consent review complete | Crop-cycle comparison against current practice; costed local BOM |
| G2 | Replication | G1 completed and published | At least 3 sites and 2 crops; local technician model demonstrated; repair and spares records |
| G3 | Adoption evidence | G2 completed | Continued-use data, abandonment reasons, willingness-to-pay interviews, and honest boundary on observed sites |
| G4 | Data-governance readiness | G3 completed | Published consent and governance policy, data protection impact assessment, retention/access rules, and grower representation in governance |
| G5 | Market-intelligence prototype | G4 completed; external regional price and supply data source documented | Bounded-region historical back-test only, with published error rates and methodology; no live planting advice |
| G6 | Site hub / OS prototype | G2 completed | Lab and single-site evaluation of update security, offline operation, backup/restore, hardware cost, maintenance burden, and failure behavior |

G5 and G6 remain unscheduled because hardware validation, pilot evidence,
consented data, security/maintenance capacity, and partner availability do not
yet exist. Listing the tracks is a statement of direction, not a delivery
commitment.

## 9. Open questions

- Which board families can share one control core without divergent behavior?
- Which existing greenhouse technologies are most important to integrate
  first, and who can validate those integrations locally?
- What minimum hub specification stays below a realistic repurposed-hardware
  cost while remaining secure and maintainable?
- Who is liable for a planting recommendation, and in which jurisdictions
  would rankings be treated as agricultural, financial, or market advice?
- Can regional supply data be published without enabling buyer coordination,
  manipulation, or coordinated over-planting?
- What inclusion tests would show that low-connectivity and low-resource
  growers benefit rather than being excluded?
