# OMNIS Threat Model
Assets: user accounts, project registry, evidence, approvals, audit log, connector references.
Threats: credential stuffing, session theft, IDOR across orgs, SSRF via scanner, malicious evidence content, agent privilege escalation, self-approval, audit tampering, secret leakage, fake metrics, supply-chain compromise.
Controls: scrypt, hashed sessions, ownership checks, SSRF private-IP blocks, capability allowlists, approval separation, hash-chained audit, data-class labels, zero paid deps in core, secret-pattern rejection.
Residual: DNS rebinding TOCTOU, ephemeral signer keys, no rate limiting yet, single-owner orgs.
