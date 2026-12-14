import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
test('cookie csrf wiring present',()=>{const s=fs.readFileSync('src/server.js','utf8');assert.match(s,/HttpOnly/);assert.match(s,/SameSite=Lax/);assert.match(s,/csrf_failed/);assert.match(s,/logout/)});
