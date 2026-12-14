import dns from 'node:dns/promises';import net from 'node:net';import http from 'node:http';import https from 'node:https';
export function isPrivateIp(ip){
 if(net.isIPv4(ip)){const p=ip.split('.').map(Number);return p[0]===10||p[0]===127||p[0]===0||(p[0]===169&&p[1]===254)||(p[0]===172&&p[1]>=16&&p[1]<=31)||(p[0]===192&&p[1]===168)||(p[0]===100&&p[1]>=64&&p[1]<=127)||p[0]>=224}
 const x=ip.toLowerCase();return x==='::1'||x==='::'||x.startsWith('fe80:')||x.startsWith('fc')||x.startsWith('fd')||x.startsWith('ff')||x.startsWith('::ffff:127.')||x.startsWith('::ffff:10.')||x.startsWith('::ffff:192.168.')||x.startsWith('::ffff:169.254.');
}
export async function resolvePinned(url,lookup=(h,o)=>dns.lookup(h,o)){
 const u=new URL(url);if(!['http:','https:'].includes(u.protocol))throw new Error('bad_scheme');
 if(u.username||u.password)throw new Error('credentials_in_url');
 const host=u.hostname;if(host==='localhost'||host.endsWith('.local')||host==='metadata.google.internal')throw new Error('private_host');
 const addrs=net.isIP(host)?[{address:host,family:net.isIP(host)}]:await lookup(host,{all:true});
 if(!addrs.length||addrs.some(a=>!net.isIP(a.address)||isPrivateIp(a.address)))throw new Error('private_ip_blocked');
 return {url:u,address:addrs[0].address,family:addrs[0].family||net.isIP(addrs[0].address)};
}
export async function pinnedFetch(url,{method='GET',headers={},body,timeoutMs=8000,maxBytes=65536,lookup,transport}={}){
 const pin=await resolvePinned(url,lookup);const u=pin.url;
 if(transport)return transport(pin,{method,headers,body,timeoutMs,maxBytes});
 return new Promise((resolve,reject)=>{
  const lib=u.protocol==='https:'?https:http;
  const req=lib.request({protocol:u.protocol,hostname:pin.address,port:u.port||undefined,path:u.pathname+u.search,method,headers:{...headers,host:u.host},servername:u.hostname,lookup:(h,o,cb)=>cb(null,pin.address,pin.family),timeout:timeoutMs},res=>{
   const chunks=[];let n=0;res.on('data',c=>{n+=c.length;if(n>maxBytes){req.destroy(new Error('response_too_large'))}else chunks.push(c)});res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,text:Buffer.concat(chunks).toString(),pinned_ip:pin.address}));
  });req.on('timeout',()=>req.destroy(new Error('timeout')));req.on('error',reject);if(body)req.write(body);req.end();
 });
}

export function buildRequestOptions(pin,{method='GET',headers={},timeoutMs=8000}={}){const u=pin.url;return{protocol:u.protocol,hostname:pin.address,port:u.port||undefined,path:u.pathname+u.search,method,headers:{...headers,host:u.host},servername:u.hostname,rejectUnauthorized:true,timeout:timeoutMs}}
