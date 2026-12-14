import {execFile} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {openDb,createUser,scheduleJob} from '/home/hatch/workspace/omnis/src/core.js';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'omnis-mp-'));const file=path.join(dir,'db.sqlite');
let db=openDb(file);const u=createUser(db,'a@test.com','long-password-123','owner');const j=scheduleJob(db,u,'monitor_http',{});db.close();
const worker=`import {openDb,acquireLease} from '/home/hatch/workspace/omnis/src/core.js';const db=openDb(process.argv[1]);console.log(JSON.stringify({pid:process.pid,...acquireLease(db,process.argv[2],process.argv[3])}));db.close()`;
const run=w=>new Promise((res,rej)=>execFile(process.execPath,['--input-type=module','-e',worker,file,j.id,w],(e,out,err)=>e?rej(new Error(err)):res(JSON.parse(out))));
const results=await Promise.all([run('w1'),run('w2'),run('w3'),run('w4')]);
console.log(results);console.log('acquired',results.filter(r=>r.acquired).length);
db=openDb(file);console.log('integrity',db.prepare('PRAGMA integrity_check').get());db.close();
