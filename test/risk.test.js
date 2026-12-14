
import test from 'node:test';import assert from 'node:assert';
import {openDb,createUser,createOrg,createProject,computeRisk,setFindingStatus} from '../src/core.js';
test('transparent risk score',()=>{const db=openDb();const u=createUser(db,'o@test.com','long-password-123','owner');const org=createOrg(db,u,'A');const p=createProject(db,u,org.id,'P','critical');db.prepare('INSERT INTO findings VALUES(?,?,?,?,?,?,?,?)').run('f1',p.id,null,'x','high','open',null,new Date().toISOString());const r=computeRisk(db,u,p.id);assert.equal(r.score,40);assert.equal(r.band,'medium');setFindingStatus(db,u,'f1','fixed');assert.equal(computeRisk(db,u,p.id).score,15)});
