
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
import {health} from './observability.js';
import {openDb,createUser,login,authUser,can,audit,verifyAudit,rateLimiter,createOrg,createProject,addAsset,snapshotDna,listProjects,csrfToken,verifyCsrf,revokeSessions} from './core.js';
const db=openDb(process.env.OMNIS_DB||'omnis.db');
if(process.env.OMNIS_ADMIN_EMAIL&&process.env.OMNIS_ADMIN_PASSWORD){try{createUser(db,process.env.OMNIS_ADMIN_EMAIL,process.env.OMNIS_ADMIN_PASSWORD,'owner')}catch{}}
const send=(res,code,obj)=>{res.writeHead(code,{'content-type':'application/json','x-content-type-options':'nosniff'});res.end(JSON.stringify(obj))};
const body=req=>new Promise(r=>{let d='';req.on('data',c=>{d+=c;if(d.length>65536)req.destroy()});req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch{r({})}})});
const allow=rateLimiter(120,60000);
const cookie=req=>{const out={};for(const part of (req.headers.cookie||'').split(';')){const i=part.indexOf('=');if(i<0)continue;const k=part.slice(0,i).trim();try{out[k]=decodeURIComponent(part.slice(i+1).trim())}catch{return {}}}return out};
const token=req=>(req.headers.authorization||'').replace('Bearer ','')||cookie(req).omnis_session||'';
export const sessionCookie=(t,prod=process.env.NODE_ENV==='production')=>`omnis_session=${encodeURIComponent(t)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=86400${prod?'; Secure':''}`;
export const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://x'); if(url.pathname.startsWith('/api/')&&!allow(req.socket.remoteAddress||'local'))return send(res,429,{error:'rate_limited'});
 if(req.method==='POST'&&req.headers.origin){try{if(!req.headers.host||new URL(req.headers.origin).host!==req.headers.host)return send(res,403,{error:'origin_failed'})}catch{return send(res,403,{error:'origin_failed'})}}
 if(req.method==='POST'&&cookie(req).omnis_session&&!['/api/auth/login','/api/auth/register'].includes(url.pathname)&&!verifyCsrf(cookie(req).omnis_session,req.headers['x-csrf-token']||''))return send(res,403,{error:'csrf_failed'});
 if(url.pathname==='/api/auth/logout'&&req.method==='POST'){const u=authUser(db,token(req));if(u)revokeSessions(db,u);res.setHeader('set-cookie','omnis_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0');return send(res,200,{logged_out:true})}
 if(url.pathname==='/api/health')return send(res,200,{service:'OMNIS',phase:1,status:'ok',data_class:'REAL',audit_valid:verifyAudit(db),components:health(db),time:new Date().toISOString()});
 if(url.pathname==='/api/auth/register'&&req.method==='POST'){const b=await body(req);try{return send(res,201,createUser(db,b.email,b.password,'viewer'))}catch(e){return send(res,400,{error:e.message})}}
 if(url.pathname==='/api/auth/login'&&req.method==='POST'){const b=await body(req);const out=login(db,b.email||'',b.password||'');if(!out)return send(res,401,{error:'invalid_credentials'});res.setHeader('set-cookie',sessionCookie(out.token));return send(res,200,{...out,csrf_token:csrfToken(out.token)})}
 if(url.pathname==='/api/me'){const u=authUser(db,token(req));return u?send(res,200,u):send(res,401,{error:'unauthorized'})}
 if(url.pathname==='/api/admin/audit'){const u=authUser(db,token(req));if(!can(u,['owner','admin','auditor']))return send(res,403,{error:'forbidden'});return send(res,200,{valid:verifyAudit(db),rows:db.prepare('SELECT id,actor_id,action,target,hash,created_at FROM audit_log ORDER BY id DESC LIMIT 100').all()})}
 if(url.pathname==='/api/admin/emergency-stop'&&req.method==='POST'){const u=authUser(db,token(req));if(!can(u,['owner']))return send(res,403,{error:'forbidden'});const b=await body(req);db.prepare("UPDATE system_state SET value=?,updated_at=datetime('now') WHERE key='emergency_stop'").run(String(!!b.enabled));audit(db,u.id,'emergency_stop.set','system',{enabled:!!b.enabled});return send(res,200,{emergency_stop:!!b.enabled})}
 const u=authUser(db,token(req));
 if(url.pathname==='/api/orgs'&&req.method==='POST'){if(!u)return send(res,401,{error:'unauthorized'});const b=await body(req);return send(res,201,createOrg(db,u,b.name))}
 if(url.pathname==='/api/projects'&&req.method==='GET'){if(!u)return send(res,401,{error:'unauthorized'});return send(res,200,listProjects(db,u))}
 if(url.pathname==='/api/projects'&&req.method==='POST'){if(!u)return send(res,401,{error:'unauthorized'});const b=await body(req);try{return send(res,201,createProject(db,u,b.org_id,b.name,b.criticality))}catch(e){return send(res,403,{error:e.message})}}
 let m=url.pathname.match(/^\/api\/projects\/([^/]+)\/assets$/);if(m&&req.method==='POST'){if(!u)return send(res,401,{error:'unauthorized'});const b=await body(req);try{return send(res,201,addAsset(db,u,m[1],b.kind,b.value))}catch(e){return send(res,400,{error:e.message})}}
 m=url.pathname.match(/^\/api\/projects\/([^/]+)\/dna$/);if(m&&req.method==='POST'){if(!u)return send(res,401,{error:'unauthorized'});try{return send(res,201,snapshotDna(db,u,m[1]))}catch(e){return send(res,403,{error:e.message})}}
 if(url.pathname==='/'||url.pathname==='/index.html'){res.writeHead(200,{'content-type':'text/html'});return res.end(fs.readFileSync(new URL('../public/index.html',import.meta.url)))}
 if(url.pathname.startsWith('/assets/')){const f=path.join(process.cwd(),'assets/reference',path.basename(url.pathname));if(fs.existsSync(f)){res.writeHead(200,{'content-type':'image/jpeg'});return res.end(fs.readFileSync(f))}}
 send(res,404,{error:'not_found'});
});
if(import.meta.url===`file://${process.argv[1]}`)server.listen(process.env.PORT||8787,()=>console.log('OMNIS Phase 1 listening'));
