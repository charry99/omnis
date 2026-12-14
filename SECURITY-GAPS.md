# Security Gaps
Fixed in Phase 8: deterministic DNS fixtures, private-IP resolution block, rate limiter wired to API, README corrected.
Remaining: DNS TOCTOU between validation and fetch, ephemeral signer keys, no email verification, no CSRF cookie flow, single-owner orgs, no external audit, no production secrets manager, scanner redirect targets not revalidated because redirects are manual/not followed.
