
import test from 'node:test';import assert from 'node:assert';
import {openDb,createUser,createOrg,createProject,scanHttp,validatePublicUrl,isPrivateIp} from '../src/core.js';
test('SSRF blocks private',async()=>{assert.equal(isPrivateIp('127.0.0.1'),true);await assert.rejects(()=>validatePublicUrl('http://127.0.0.1/admin'));await assert.rejects(()=>validatePublicUrl('file:///etc/passwd'))});
test('scan records real result and finding',async()=>{const db=openDb();const u=createUser(db,'o@test.com','long-password-123','owner');const org=createOrg(db,u,'A');const p=createProject(db,u,org.id,'P');const fake=async()=>new Response('hello',{status:200,headers:{'content-type':'text/html'}});const out=await scanHttp(db,u,p.id,'https://example.com',fake,async()=>[{address:'93.184.216.34'}]);assert.equal(out.status,'completed');assert.equal(out.result.status,200);assert.equal(db.prepare('SELECT COUNT(*) c FROM findings').get().c,1)});
