# ThreatCollab

**Threat Intelligence Sharing & Collaboration Platform for Incident Response Teams**

ThreatCollab is a web application designed for real-time threat intel sharing and collaboration during active hunts and investigations. It streamlines the workflow between analysts and hunt leads, providing a structured approach to incident response and digital forensics.

## Overview

ThreatCollab bridges the gap between individual analyst findings and team-wide situational awareness. Analysts can submit events as they discover them, hunt leads review and approve submissions, and accepted events are visualized on a collaborative timeline.

### Key Features

- **Event Submission Workflow** - Analysts submit findings/events during a hunt
- **Review Pipeline** - Hunt leads review and approve events before they're added to the official timeline
- **Interactive Timeline** - Visual or flat timeline view of accepted events for the entire investigation
- **Guided Hunting** - Automatic follow-on questions and hunt suggestions based on analyst findings
- **Real-time Collaboration** - Team members can see updates as the investigation progresses

## How It Works

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Analyst   │────▶│  Hunt Lead  │────▶│  Timeline   │
│  Submits    │     │   Reviews   │     │  (Accepted) │
│   Event     │     │  & Approves │     │   Events    │
└─────────────┘     └─────────────┘     └─────────────┘

       │                                       │
       ▼                                       ▼
┌─────────────┐                        ┌─────────────┐
│  Follow-on  │                        │   Visual    │
│  Questions  │                        │   Timeline  │
│  & Hunts    │                        │    View     │
└─────────────┘                        └─────────────┘
```

## Inspiration

ThreatCollab draws inspiration from:
- [DFIR-IRIS](https://github.com/dfir-iris/iris-web) - Incident Response platform
- [Catalyst](https://github.com/SecurityBrewery/catalyst) - Security automation and case management

**What makes ThreatCollab different?**
- Focused specifically on **IR and forensics workflows**
- Emphasizes **real-time collaboration during active hunts**
- Built-in **review/approval workflow** for quality control
- **Guided hunting** with follow-on suggestions

## Planned Features

### Core
- [ ] User authentication & role management (Analyst, Hunt Lead, Admin)
- [ ] Event creation and submission forms
- [ ] Review queue for hunt leads
- [ ] Event approval/rejection workflow
- [ ] Timeline view (visual and flat options)

### Timeline
- [ ] Interactive visual timeline with zoom/pan
- [ ] Flat chronological list view
- [ ] Filter by event type, analyst, severity
- [ ] Export timeline to report formats

### Collaboration
- [ ] Real-time updates via WebSockets
- [ ] Comments and notes on events
- [ ] Event linking and relationships
- [ ] Team activity feed

### Guided Hunting
- [ ] Follow-on question suggestions based on event type
- [ ] Recommended hunt queries (YARA, Sigma, KQL)
- [ ] Integration with threat intel sources
- [ ] Playbook suggestions

### Integrations
- [ ] SIEM integration (Splunk, Elastic, Sentinel)
- [ ] EDR data import
- [ ] IOC extraction and enrichment
- [ ] Report generation

## Tech Stack

*To be determined - suggestions welcome!*

## Getting Started

*Coming soon*

## Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

## License

*TBD*

---

**ThreatCollab** - Collaborate. Hunt. Respond.
