import test from 'node:test';import assert from 'node:assert';
import {openDb,createUser,createOrg,createProject,rescuePlan} from '../src/core.js';
test('rescue approval gated',()=>{const db=openDb();const u=createUser(db,'o@test.com','long-password-123','owner');const org=createOrg(db,u,'A');const p=createProject(db,u,org.id,'P');const r=rescuePlan(db,u,p.id,'domain_down');assert.equal(r.execution_enabled,false);assert.equal(r.status,'awaiting_approval')});
