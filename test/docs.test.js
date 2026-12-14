import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
test('phase0 docs exist',()=>{for(const f of ['docs/PHASE-0-ARCHITECTURE.md','docs/THREAT-MODEL.md','docs/API-CONTRACTS.md','docs/ACCEPTANCE.md'])assert.ok(fs.existsSync(f),f)});
