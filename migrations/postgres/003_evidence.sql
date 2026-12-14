
CREATE TABLE IF NOT EXISTS evidence_items(id TEXT PRIMARY KEY,project_id TEXT NOT NULL REFERENCES projects(id),kind TEXT NOT NULL,content TEXT NOT NULL,content_hash TEXT NOT NULL,data_class TEXT NOT NULL CHECK(data_class IN ('REAL','SIMULATED','UNAVAILABLE')),source TEXT NOT NULL,created_by TEXT NOT NULL,created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS trust_attestations(id TEXT PRIMARY KEY,evidence_id TEXT NOT NULL REFERENCES evidence_items(id),signer_id TEXT NOT NULL,public_key TEXT NOT NULL,signature TEXT NOT NULL,created_at TEXT NOT NULL);
