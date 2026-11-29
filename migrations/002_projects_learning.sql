-- Phase 12 + Learning. Non-destructive.

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  root TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  index_state TEXT NOT NULL DEFAULT 'unindexed' CHECK (index_state IN ('unindexed','indexing','ready','stale','failed')),
  indexed_at TEXT,
  ignore TEXT NOT NULL DEFAULT '[]',
  exclude_secrets INTEGER NOT NULL DEFAULT 1,
  owner TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS project_files (
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  path TEXT NOT NULL,
  sha256 TEXT NOT NULL,
  size INTEGER NOT NULL DEFAULT 0,
  kind TEXT NOT NULL DEFAULT 'text',       -- text|binary|symlink|other
  lang TEXT NOT NULL DEFAULT '',
  indexed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (project_id, path)
);

CREATE TABLE IF NOT EXISTS project_symbols (
  project_id TEXT NOT NULL,
  path TEXT NOT NULL,
  name TEXT NOT NULL,
  kind TEXT NOT NULL,                       -- func|class|method|route|export|title|const
  line INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (project_id, path, name, kind, line)
);

CREATE TABLE IF NOT EXISTS project_edges (
  project_id TEXT NOT NULL,
  src TEXT NOT NULL,
  dst TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'import',      -- import|reference|test
  PRIMARY KEY (project_id, src, dst, kind)
);

-- Continuous learning (governed). 
CREATE TABLE IF NOT EXISTS learning_events (
  id TEXT PRIMARY KEY,
  ts TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  kind TEXT NOT NULL,                        -- feedback|correction|preference|workflow|observation|quality
  source TEXT NOT NULL DEFAULT '',
  trust TEXT NOT NULL DEFAULT 'untrusted_external' CHECK (trust IN ('trusted_user','untrusted_external','system')),
  payload TEXT NOT NULL DEFAULT '{}',
  project_id TEXT
);

CREATE TABLE IF NOT EXISTS learning_candidates (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  category TEXT NOT NULL,                    -- preference|fact|project_knowledge|workflow|feedback|skill|quality
  content TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT '',
  provenance TEXT NOT NULL DEFAULT '{}',
  trust TEXT NOT NULL DEFAULT 'untrusted_external' CHECK (trust IN ('trusted_user','untrusted_external','system')),
  state TEXT NOT NULL CHECK (state IN ('observed','candidate','reviewed','tested','approved','rejected','quarantined','disabled','revoked','superseded')) DEFAULT 'candidate',
  version INTEGER NOT NULL DEFAULT 1,
  retention TEXT NOT NULL DEFAULT 'until_deleted',
  related TEXT NOT NULL DEFAULT '[]',
  evidence TEXT NOT NULL DEFAULT '{}',       -- evaluation results (measured, not invented)
  excludes TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS preferences (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT '',
  approved INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS learning_config (
  key TEXT PRIMARY KEY, value TEXT NOT NULL
);
