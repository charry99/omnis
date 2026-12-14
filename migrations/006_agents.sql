
CREATE TABLE IF NOT EXISTS agent_registry(id TEXT PRIMARY KEY,name TEXT NOT NULL,capabilities_json TEXT NOT NULL,owner_id TEXT NOT NULL,enabled INTEGER NOT NULL DEFAULT 1,created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS approvals(id TEXT PRIMARY KEY,requested_by TEXT NOT NULL,action TEXT NOT NULL,payload_json TEXT NOT NULL,payload_hash TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'pending',decided_by TEXT,created_at TEXT NOT NULL,decided_at TEXT);
CREATE TABLE IF NOT EXISTS agent_tasks(id TEXT PRIMARY KEY,agent_id TEXT NOT NULL,project_id TEXT,kind TEXT NOT NULL,payload_json TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'queued',approval_id TEXT,created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
