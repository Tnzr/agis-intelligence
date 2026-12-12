# AGIS Risks and Open Questions

**Bryan Garcia Rodriguez · Pioneer Innovations Collective LLC · 2026-12-12**

What a diligence reviewer will ask, answered honestly.

## Technical

- **The firmware has not run on hardware.** It compiles and the control logic
  passes simulation tests, but sensor noise, PWM behavior on a real pump,
  watchdog handling, and power-loss recovery are unmeasured. Mitigation:
  bench validation is step 1 of the roadmap, before any field claim.
- **The PCB has not been fabricated or tested.** GreenPrints designs are
  published as reviewed images only.
- **No priced BOM.** Historical parts totals ($173.87 minimal, $404.85
  complete) are US parts lists, not quotes. Pilot-country landed cost,
  assembly, and install labor are unknown until step 3 of the roadmap.
- **Sole founder, one engineer.** All firmware, hardware, and demo work is
  one person. Delivery risk is real; the pilot plan leans on a partner
  organization's local technician capacity for installation and maintenance.

## Market and adoption

- **No evidence of demand yet.** No grower interviews, willingness-to-pay
  data, or letters of intent. The WFP/DIV drafts list these as gaps.
- **Substitutes are cheap.** Manual watering and $20 timers are the actual
  competition; AGIS must beat them on metered water savings and operator
  time, not on features.
- **Grant dependence.** If WFP/DIV/SBIR all pass, the pilot still proceeds
  slower via crowdfunding or a paid nursery pilot, but 2026-2027 timelines
  assume at least one grant lands.

## Program

- **No pilot partner.** The gating dependency for both UN applications and
  the pilot itself. Shortlist is ready; outreach is the next action.
- **WFP form requires current WFP-country operations.** A signed
  implementing-partner arrangement is the qualifying path; a US-only entity
  does not qualify on its own.
- **DIV requires prior real-world use.** A field test must exist before
  Stage 1 submission; the applications are held for this reason.

## Legal and operational

- **Sole founder, Florida LLC.** Corporate structure is simple and clean for
  US grants; a local partner entity is required for UNICEF Venture Fund and
  practical for in-country work.
- **Open-source strategy vs. defensibility.** Competitors can copy the
  design; the moat is the deployed reference, the partner network, and
  published measurements, not secrecy.

## Future-track risks: market intelligence, data, and platform

These risks concern the unscheduled vision in `vision-and-market-exploration.md`;
none of the underlying features exists today.

- **Bad planting advice and livelihood harm.** Unvalidated crop-profitability
  rankings could cause over-planting, crop loss, or financial harm. Mitigation:
  publish uncertainty and methodology, avoid live advice in early prototypes,
  use human agronomic review, and evaluate against historical data before any
  grower-facing output.
- **Consent and data governance.** Operational telemetry is not automatically
  consent for aggregation, research, or market analysis. Granular opt-in,
  withdrawal, retention limits, local ownership options, and grower
  representation are prerequisites, not optional additions.
- **Re-identification.** Regional agricultural data can identify small farms or
  cooperatives even after aggregation. Minimum cohort sizes, suppression rules,
  access control, and privacy review are needed.
- **Buyer coordination and coordinated over-planting.** Public profitability
  signals can be gamed or can synchronize planting decisions enough to collapse
  prices. Market-design review is required before publication, not after.
- **Exclusion of low-connectivity growers.** A hub, web app, or data market can
  favor connected and better-resourced users. Offline-first design, shared
  access, local languages, and inclusion testing are unresolved requirements.
- **Hub/OS security and maintenance.** Containerized services or Linux images
  on repurposed computers create patching, backup, physical-security, support,
  and abandonment burdens. No update or recovery design has been validated.
- **Hardware fragmentation.** ESP32, Arduino-class boards, Raspberry Pi,
  Jetson, and third-party greenhouse equipment have different capabilities and
  failure modes. A compatibility matrix and repeatable validation process do
  not exist.
- **Regulatory and agricultural-advice uncertainty.** Crop ranking,
  market-intelligence, or any future transaction layer may trigger agricultural
  advice, commodity, competition, data-protection, consumer-protection, or
  financial-regulation questions depending on jurisdiction. Legal review is
  required before user-facing release.

## Questions open to funders/partners

- Which pilot metrics does the funder weight most: water savings, net
  margin, or adoption/continued-use?
- Is a process evaluation acceptable at Stage 1 scale, or is a powered
  comparison expected?
- What partner type is preferred: university (Zamorano, La Molina), public
  institute (AGROSAVIA, INIAP, IDIAF, CARDI), or NGO (Vivamos Mejor, IICA)?
