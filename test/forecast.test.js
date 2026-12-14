import test from 'node:test';import assert from 'node:assert';
import {openDb,createUser,createOrg,createProject,forecastRisk,simulateFailure} from '../src/core.js';
test('forecast separates facts',()=>{const db=openDb();const u=createUser(db,'o@test.com','long-password-123','owner');const org=createOrg(db,u,'A');const p=createProject(db,u,org.id,'P');const f=forecastRisk(db,u,p.id);assert.ok(f.facts);assert.ok(f.limitations.includes('not a measured fact'));assert.equal(simulateFailure(db,u,p.id,'domain_down').data_class,'SIMULATED')});
