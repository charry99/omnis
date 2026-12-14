import test from 'node:test';import assert from 'node:assert';
import {governancePolicy} from '../src/core.js';
test('governance human control',()=>{const p=governancePolicy();assert.equal(p.human_final_authority,true);assert.equal(p.agent_vote,false);assert.equal(p.token_weight,0)});
