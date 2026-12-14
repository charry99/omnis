# Caller Audit
GAP: scanHttp and web3Read still default to global fetch with validatePublicUrl. They do not yet use pinnedFetch in production. Test injection preserved. This must be fixed before production.
