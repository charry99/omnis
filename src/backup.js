import fs from 'node:fs';import crypto from 'node:crypto';
export const sha256File=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
export function createBackup(dbFile,backupFile){fs.copyFileSync(dbFile,backupFile);fs.chmodSync(backupFile,0o600);const manifest={file:backupFile,sha256:sha256File(backupFile),created_at:new Date().toISOString(),data_class:'REAL'};fs.writeFileSync(backupFile+'.manifest.json',JSON.stringify(manifest,null,2),{mode:0o600});return manifest}
export function verifyBackup(backupFile){if(!fs.existsSync(backupFile)||!fs.existsSync(backupFile+'.manifest.json'))return{valid:false,error:'missing'};const m=JSON.parse(fs.readFileSync(backupFile+'.manifest.json','utf8'));return{valid:m.sha256===sha256File(backupFile),manifest:m}}
export function restoreBackup(backupFile,targetFile){const v=verifyBackup(backupFile);if(!v.valid)throw new Error('backup_integrity_failed');fs.copyFileSync(backupFile,targetFile);return{restored:true}}
