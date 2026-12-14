import test from 'node:test';import assert from 'node:assert';
import {openDb,createUser,economyCredit} from '../src/core.js';
test('economy simulation only',()=>{const db=openDb();const u=createUser(db,'o@test.com','long-password-123','owner');const out=economyCredit(db,u,'acct',100,'test');assert.equal(out.balance,100);assert.equal(out.real_funds,false)});
