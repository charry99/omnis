import test from 'node:test';import assert from 'node:assert';
import {resolvePinned,pinnedFetch,isPrivateIp} from '../src/pinned.js';
const pub=async()=>[{address:'93.184.216.34',family:4}];
test('pinned public and private ranges',async()=>{assert.equal((await resolvePinned('https://example.com',pub)).address,'93.184.216.34');for(const ip of ['127.0.0.1','10.0.0.1','169.254.169.254','::1','fe80::1','fd00::1'])assert.equal(isPrivateIp(ip),true);await assert.rejects(()=>resolvePinned('https://x.example',async()=>[{address:'8.8.8.8'},{address:'10.0.0.1'}]));await assert.rejects(()=>resolvePinned('https://user:pass@example.com',pub))});
test('pinned transport receives validated ip',async()=>{let seen;const r=await pinnedFetch('https://example.com/a',{lookup:pub,transport:async(pin)=>{seen=pin;return{status:200,text:'ok'}}});assert.equal(seen.address,'93.184.216.34');assert.equal(r.status,200)});
