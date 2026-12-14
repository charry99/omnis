import test from 'node:test';import assert from 'node:assert';
import {openDb,createUser,createApiKey,verifyApiKey,createIncident} from '../src/core.js';
test('api keys hashed and incidents',()=>{const db=openDb();const u=createUser(db,'o@test.com','long-password-123','owner');const k=createApiKey(db,u,'read');assert.equal(verifyApiKey(db,k.key).valid,true);assert.equal(db.prepare('SELECT key_hash FROM api_keys').get().key_hash.includes(k.key),false);assert.equal(createIncident(db,u,null,'Down','high').status,'open')});
