import test from 'node:test';import assert from 'node:assert';
import {openDb,observatory} from '../src/core.js';
test('observatory privacy threshold',()=>{assert.equal(observatory(openDb()).status,'insufficient_data')});
