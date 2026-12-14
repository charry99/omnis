export function emailConfig(env=process.env){return{status:env.SMTP_HOST&&env.SMTP_FROM?'CONFIGURED':'UNAVAILABLE',host:env.SMTP_HOST||null,from:env.SMTP_FROM||null}}
export async function sendEmail(){const c=emailConfig();if(c.status!=='CONFIGURED')return{status:'UNAVAILABLE',sent:false};return{status:'CONFIGURED_BUT_TRANSPORT_NOT_IMPLEMENTED',sent:false}}
