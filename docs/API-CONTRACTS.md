# API Contracts
GET /api/health -> {service,phase,status,data_class,audit_valid,time}
POST /api/auth/register {email,password} -> 201 user viewer
POST /api/auth/login -> {token,user} or 401 generic
GET /api/me Bearer -> user
POST /api/orgs Bearer {name}
GET/POST /api/projects Bearer
POST /api/projects/:id/assets {kind,value}
POST /api/projects/:id/dna
GET /api/admin/audit owner/admin/auditor
POST /api/admin/emergency-stop owner {enabled}
Errors: {error:string}. No secret values returned.
