import test from 'node:test';import assert from 'node:assert';
import {openDb,createUser,createOrg,createProject,addAsset,crossProjectGraph} from '../src/core.js';
test('cross project shared dependency',()=>{const db=openDb();const u=createUser(db,'o@test.com','long-password-123','owner');const org=createOrg(db,u,'A');const a=createProject(db,u,org.id,'A1');const b=createProject(db,u,org.id,'B1');addAsset(db,u,a.id,'domain','shared.example.com');addAsset(db,u,b.id,'domain','shared.example.com');assert.equal(crossProjectGraph(db,u).edges.length,1)});
