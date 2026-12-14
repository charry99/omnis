# OMNIS Blocker Clearance
1 PostgreSQL: need real PG instance (free hosted or local install outside VM restriction).
2 Email: need provider account/API key from owner, then adapter + delivery test.
3 Staging: need free hosting target + env secrets from owner.
4 External audit: need independent reviewer.
5 Live TLS/socket: test pinnedFetch against public HTTPS + cert failure cases.
6 Signer vault: need KMS/HSM/vault choice from owner.
No feature work. Each blocker closes only with evidence.

Update: PostgreSQL cleared locally. Live TLS pinned fetch fails in this VM because egress proxy intercepts direct socket. Email adapter boundary added, provider still UNAVAILABLE.
