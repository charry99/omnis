# Outside Blockers
Email: choose free provider, owner creates account/API key, store in secret manager, set SMTP_HOST/SMTP_FROM.
Staging: choose free host, owner connects account, deploy RC1, run health + TLS pinned test.
Auditor: send EXTERNAL-AUDIT-PACK.md to independent reviewer.
Live TLS: run pinnedFetch on staging normal network.
KMS/HSM: owner provisions, signer private key never in repo/logs.
