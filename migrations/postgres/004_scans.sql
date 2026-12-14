
CREATE TABLE IF NOT EXISTS scan_runs(id TEXT PRIMARY KEY,project_id TEXT NOT NULL REFERENCES projects(id),target TEXT NOT NULL,status TEXT NOT NULL,result_json TEXT NOT NULL,evidence_id TEXT,created_by TEXT NOT NULL,created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS findings(id TEXT PRIMARY KEY,project_id TEXT NOT NULL REFERENCES projects(id),scan_id TEXT,title TEXT NOT NULL,severity TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'open',evidence_id TEXT,created_at TEXT NOT NULL);
