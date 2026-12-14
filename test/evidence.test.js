
import test from 'node:test';import assert from 'node:assert';
import {openDb,createUser,createOrg,createProject,addEvidence,attestEvidence,verifyEvidence} from '../src/core.js';
test('evidence hash and attestation verify, tamper fails',()=>{const db=openDb();const u=createUser(db,'o@test.com','long-password-123','owner');const org=createOrg(db,u,'A');const p=createProject(db,u,org.id,'P');const e=addEvidence(db,u,p.id,'scan','real output','local-check');attestEvidence(db,u,e.id);assert.equal(verifyEvidence(db,e.id).valid,true);db.prepare('UPDATE evidence_items SET content=? WHERE id=?').run('tampered',e.id);assert.equal(verifyEvidence(db,e.id).valid,false)});
