
import test from 'node:test';import assert from 'node:assert';
import {openDb,createUser,ingestEvent,eventHistory,scheduleJob,runDueJobs,observability} from '../src/core.js';
test('events jobs observability',async()=>{const db=openDb();const u=createUser(db,'o@test.com','long-password-123','owner');ingestEvent(db,u,{type:'health.ok',payload:{}});assert.equal(eventHistory(db).length,1);scheduleJob(db,u,'ping',{x:1});scheduleJob(db,u,'boom',{});const out=await runDueJobs(db,{ping:async p=>p.x+1,boom:async()=>{throw new Error('fail')}});assert.deepEqual(out.map(x=>x.status),['done','failed']);assert.equal(observability(db).events,1)});
