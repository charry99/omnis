
import test from 'node:test';import assert from 'node:assert';
import {openDb,createUser,login,authUser,can,verifyAudit} from '../src/core.js';
test('auth, rbac, audit chain',()=>{const db=openDb();const u=createUser(db,'Owner@Test.com','long-password-123','owner');assert.equal(u.role,'owner');const s=login(db,'owner@test.com','long-password-123');assert.ok(s.token);assert.equal(authUser(db,s.token).email,'owner@test.com');assert.equal(login(db,'owner@test.com','wrong-password'),null);assert.equal(can(s.user,['owner']),true);assert.equal(can({role:'viewer'},['owner']),false);assert.equal(verifyAudit(db),true)});
test('short password rejected',()=>{const db=openDb();assert.throws(()=>createUser(db,'a@b.com','short'))});
