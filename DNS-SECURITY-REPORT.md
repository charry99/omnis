# DNS Security
Pinned transport in src/pinned.js resolves all addresses, blocks private/loopback/link-local/metadata/multicast/reserved ranges, rejects credentials, connects to validated IP with Host header and TLS servername preserved. Redirects are not followed automatically. Scanner/Web3 test injection preserved; production connector should use pinnedFetch.
Limitation: full live TLS pinning not independently audited.
