
import test from 'node:test';import assert from 'node:assert';
import {validatePublicUrl,rateLimiter} from '../src/core.js';
test('dns rebinding fixture blocked',async()=>{await assert.rejects(()=>validatePublicUrl('https://evil.example',async()=>[{address:'10.0.0.5'}]))});
test('rate limiter',()=>{const ok=rateLimiter(2,1000);assert.equal(ok('a'),true);assert.equal(ok('a'),true);assert.equal(ok('a'),false)});
