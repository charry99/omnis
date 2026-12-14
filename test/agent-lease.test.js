import test from 'node:test';import assert from 'node:assert';
import {openDb,createUser,registerAgent,createAgentTask,claimAgentTask,completeAgentTask} from '../src/core.js';
test('agent task lease lifecycle',()=>{const db=openDb();const u=createUser(db,'o@test.com','long-password-123','owner');const a=registerAgent(db,u,'A',['scan']);const t=createAgentTask(db,u,a.id,null,'scan');assert.equal(claimAgentTask(db,a.id).id,t.id);assert.equal(completeAgentTask(db,t.id,'ok').status,'done')});
