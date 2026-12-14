
CREATE TABLE IF NOT EXISTS organizations(id TEXT PRIMARY KEY,name TEXT NOT NULL,owner_id TEXT NOT NULL,created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS projects(id TEXT PRIMARY KEY,org_id TEXT NOT NULL REFERENCES organizations(id),name TEXT NOT NULL,slug TEXT NOT NULL,criticality TEXT NOT NULL CHECK(criticality IN ('low','medium','high','critical')),data_class TEXT NOT NULL DEFAULT 'REAL',created_at TEXT NOT NULL,UNIQUE(org_id,slug));
CREATE TABLE IF NOT EXISTS project_assets(id TEXT PRIMARY KEY,project_id TEXT NOT NULL REFERENCES projects(id),kind TEXT NOT NULL,value TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(project_id,kind,value));
CREATE TABLE IF NOT EXISTS digital_dna_versions(id TEXT PRIMARY KEY,project_id TEXT NOT NULL REFERENCES projects(id),version INTEGER NOT NULL,dna_json TEXT NOT NULL,dna_hash TEXT NOT NULL,created_by TEXT NOT NULL,created_at TEXT NOT NULL,UNIQUE(project_id,version));
