# PRODUCTION-HARDENING-REPORT.md
Implemented: memberships/roles, hashed one-time auth tokens for email verification/recovery, session revocation, CSRF token helper, signer rotation with versioned public keys (private key returned once for vault, not stored), rate limiting, deterministic SSRF fixtures.
Partial/unavailable: DNS pinning TOCTOU not fully eliminated in Node fetch, PostgreSQL runtime not tested (no server), staging not deployed, external audit not done, email sending not integrated.
