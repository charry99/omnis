import test from 'node:test';import assert from 'node:assert';
import {openDb,createUser,scheduleJob,claimJob,recoverInterruptedJobs} from '../src/core.js';
test('atomic claim recovery',()=>{const db=openDb();const u=createUser(db,'a@test.com','long-password-123','owner');const j=scheduleJob(db,u,'monitor_http',{});assert.equal(claimJob(db,j.id,'w1').claimed,true);assert.equal(claimJob(db,j.id,'w2').claimed,false);assert.equal(recoverInterruptedJobs(db).recovered,1);assert.equal(claimJob(db,j.id,'w2').claimed,true)});
