import test from 'node:test';import assert from 'node:assert';
import {redact,logEvent,health} from '../src/observability.js';import {openDb} from '../src/core.js';
test('redaction log health',()=>{assert.equal(redact({password:'x'}).password,'[REDACTED]');assert.doesNotMatch(logEvent('auth','warn','fail\ninjected',{token:'abc'}),/abc|\n/);assert.equal(health(openDb()).database,'ok')});
