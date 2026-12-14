import test from 'node:test';import assert from 'node:assert';
import {resolvePinned,buildRequestOptions} from '../src/pinned.js';
test('socket options pin ip preserve tls host',async()=>{const pin=await resolvePinned('https://example.com:8443/a',async()=>[{address:'93.184.216.34',family:4}]);const o=buildRequestOptions(pin);assert.equal(o.hostname,'93.184.216.34');assert.equal(o.servername,'example.com');assert.equal(o.headers.host,'example.com:8443');assert.equal(o.rejectUnauthorized,true)});
test('malformed dns fails closed',async()=>{await assert.rejects(()=>resolvePinned('https://x.example',async()=>[{address:'not-ip'}]))});
