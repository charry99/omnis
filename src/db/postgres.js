// PostgreSQL adapter boundary. Runtime verification BLOCKED until real PG + pg driver available.
// Connection string only from DATABASE_URL env, never log it.
export function postgresConfig(env=process.env){if(!env.DATABASE_URL)throw new Error('DATABASE_URL_required');return{connectionString:env.DATABASE_URL,ssl:env.PGSSLMODE==='require'?{rejectUnauthorized:true}:undefined}}
