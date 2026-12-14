
import test from 'node:test';import assert from 'node:assert';
import {openDb,createUser,registerAgent,createAgentTask,decideApproval} from '../src/core.js';
test('agent capability and approval gates',()=>{const db=openDb();const u=createUser(db,'o@test.com','long-password-123','owner');const admin=createUser(db,'a@test.com','long-password-123','admin');const ag=registerAgent(db,u,'Scanner',['scan']);assert.equal(createAgentTask(db,u,ag.id,null,'scan').status,'queued');assert.throws(()=>createAgentTask(db,u,ag.id,null,'report'));const t=createAgentTask(db,u,ag.id,null,'scan',{destructive:true});assert.equal(t.status,'awaiting_approval');assert.throws(()=>decideApproval(db,u,t.approval_id,true));assert.equal(decideApproval(db,admin,t.approval_id,true).status,'approved')});
