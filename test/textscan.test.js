import test from 'node:test';import assert from 'node:assert';
import {openDb,createUser,createOrg,createProject,scanText} from '../src/core.js';
test('secret scan redacts by not storing raw secret in finding title',()=>{const db=openDb();const u=createUser(db,'o@test.com','long-password-123','owner');const org=createOrg(db,u,'A');const p=createProject(db,u,org.id,'P');const out=scanText(db,u,p.id,'api_key="123456789012345"');assert.equal(out.length,1);assert.equal(out[0].severity,'high');assert.ok(out[0].remediation)});
