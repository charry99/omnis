# OMNIS Phase 0 Architecture
Date: 2026-12-14 IST. Status: proposal awaiting approval. No Phase 1 code yet.

## Repository inspection
- No existing ~/workspace/omnis repository was present.
- Environment: Linux VM, Node v24.22.1, npm 10.9.4, Python 3.12.3, Git 2.43.0, SQLite3 available, 4 CPU, 7.8 GiB RAM, 70G free disk.
- Docker/PostgreSQL CLI not found in PATH during inspection. Therefore local-first SQLite is the zero-cost default, with PostgreSQL migration path.
- PROJECT ZERO exists separately and will not be modified or used as a data source.

## Product boundary
OMNIS connects owner-authorized digital projects, records evidence, monitors health, identifies risks, coordinates agents, and recommends recovery. Execution is approval-gated. Financial, destructive, credential, deployment, and irreversible actions require explicit human approval per action.

Data classes are mandatory on every record and UI surface:
- REAL: observed from an authorized source with timestamp and provenance.
- SIMULATED: generated for tests/training, never mixed into real metrics.
- UNAVAILABLE: integration not connected or check failed; shown as unavailable, never zero-filled as fact.

## Architecture proposal
Modular monolith first, split only when load proves need. This keeps zero-cost deployment and testability.

Layers:
1. Web UI: server-rendered/static-first dashboard, accessible, no fake metrics.
2. API: Node.js TypeScript, REST + signed webhooks, OpenAPI contract.
3. Core domain: projects, Digital DNA, evidence, scans, risks, incidents, agents, approvals, audit.
4. Workers: scheduled scanners and agent tasks with leases, retries, idempotency keys.
5. Connectors: read-only by default. GitHub, HTTP health, DNS/TLS, RPC read-only, status pages. Write connectors disabled until separate approval design.
6. Evidence store: content-addressed files, SHA-256 hashes, signed attestations optional.
7. Observability: structured logs, metrics from real runs only, audit trail append-only.

Modules map:
- Core Engine: registry, events, policy, approvals.
- Digital DNA: versioned project fingerprint: repos, domains, contracts, dependencies, owners, criticality.
- Intelligence Scanner: authorized checks, findings with evidence.
- Predictive Intelligence: transparent rules first, ML only with labelled real data and evaluation.
- Agent Network: task contracts, capability registry, least privilege, human approval gates.
- Cross-Project Intelligence: shared dependency/risk graph, privacy boundaries per owner.
- Autonomous Rescue: runbooks, dry-run, approval, rollback plan, verification.
- Trust Verification: evidence hashes, signer identity, freshness, contradiction detection.
- Global Observatory: aggregate only consented/anonymized real data.
- Web3 Infrastructure: read-only chain checks first, no private keys ever.
- Economy: credits/accounting simulation separate from real funds; no token launch in early phases.
- Governance: roles, quorum for sensitive actions, emergency stop.
- Developer Ecosystem: API keys scoped, SDK, webhooks, docs.
- SOC: incidents, severity, timeline, containment recommendations.

## Technology choices
- TypeScript + Node 24, native test runner first to avoid dependency bloat.
- SQLite local/dev, PostgreSQL production target. Migrations are versioned SQL, reversible where practical.
- No paid APIs. Optional free tiers only after approval and failure-mode design.
- Auth: passwordless/email or OAuth later; Phase 1 local admin with hashed credentials and sessions. RBAC: owner, admin, operator, auditor, viewer, agent.
- Crypto: SHA-256 evidence hashes, Ed25519 signatures for attestations, secrets only in env/vault, never DB plaintext.
- Frontend: semantic HTML/CSS/JS first, framework only if complexity proves need.

## Database design
Core tables: users, sessions, organizations, memberships, projects, project_assets, digital_dna_versions, connectors, connector_credentials_refs, scan_runs, findings, evidence_items, risk_scores, incidents, agent_registry, agent_tasks, approvals, rescue_plans, rescue_executions, trust_attestations, observatory_aggregates, economy_ledger_simulated, governance_actions, api_keys, webhooks, audit_log.
Every mutable table: id, created_at, updated_at, owner_org_id where applicable, data_class, provenance.
Audit log: append-only, hash-chained, actor, action, target, before/after hashes, approval_id.
Credentials: only references to vault/env names, never secret values.

## Security model
- Least privilege, deny by default, per-project scopes.
- SSRF protection for scanners: allowlist schemes, block private IP/metadata ranges, DNS rebinding checks, timeouts, size caps.
- Input validation, output encoding, CSRF, secure cookies, rate limits.
- Agent sandbox: no shell by default, tool allowlists, budgets, kill switch.
- Approval policy: financial/destructive/deploy/credential/external-send actions need explicit human approval with exact payload preview.
- No private keys/seed phrases accepted anywhere. Wallet features are read-only address monitoring first.
- Security checks each phase: dependency audit, secret scan, static checks, authz tests, SSRF tests.

## Differentiation, measurable
No world-first claim. Differentiation targets:
- Evidence-first findings: every finding links to timestamped evidence and reproduction steps.
- Data-class separation enforced in schema and UI.
- Approval-gated rescue with dry-run and rollback verification.
- Cross-project dependency risk graph with owner privacy boundaries.
Metrics: scan precision on labelled fixtures, time to detect injected faults, false positive rate, rescue dry-run success, audit completeness.

## 15 phases
0 Architecture and specification. Exit: this document approved.
1 Core foundation: repo, config, DB migrations, auth/RBAC, audit log, health API, tests.
2 Project registry + Digital DNA versioning.
3 Evidence store + Trust Verification hashes/attestations.
4 Intelligence Scanner: HTTP/DNS/TLS/GitHub read-only checks.
5 Risk engine: transparent scoring, findings lifecycle.
6 Agent Network: registry, tasks, leases, approval gates.
7 Cross-Project graph and shared dependency risks.
8 Predictive Intelligence: rule-based forecasts with backtests on fixtures/real history.
9 Autonomous Rescue: runbooks, dry-run, approved execution adapters disabled by default.
10 Global Observatory: consented aggregates, privacy thresholds.
11 Web3 read-only infrastructure: address/contract monitoring, no keys/signing.
12 Economy simulation ledger, separated from real funds.
13 Governance and human control: quorum, emergency stop, policy editor.
14 Developer Ecosystem: API keys, webhooks, SDK, docs.
15 SOC + hardening: incidents, load/security tests, deployment guide, release candidate.

Each phase: inspect deps, tasks, implementation, migrations, authz, unit/integration/e2e tests, security checks, fixes, docs, completion report, limitations, stop for approval.

## Phase 0 limitations
No code, no live integrations, no metrics, no prior-art claim. Hosting, auth provider, and production DB remain decisions for Phase 1 approval.

## Visual direction from owner samples (2026-12-14)
Reference images saved in assets/reference/: global network core over Earth, and SOC command center with holographic globe.
Design language: deep space navy/black, cyan/teal primary glow, gold accents for trust/evidence, magenta sparingly for alerts/SOC. Glass panels, thin luminous lines, world map/globe as observatory motif, agent nodes as human silhouettes only in marketing art.
Product UI rule: cinematic hero art is allowed, operational screens stay readable, accessible, data-dense, and never show fabricated metrics from sample images.
