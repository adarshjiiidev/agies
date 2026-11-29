-- AEGIS multi-agent workforce + missions + simulation separation. Non-destructive.

CREATE TABLE IF NOT EXISTS agents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  enabled INTEGER NOT NULL DEFAULT 1,
  system_profile TEXT NOT NULL DEFAULT '',
  allowed_models TEXT NOT NULL DEFAULT '[]',
  preferred_model TEXT NOT NULL DEFAULT '',
  skills TEXT NOT NULL DEFAULT '[]',
  tools TEXT NOT NULL DEFAULT '[]',            -- allowlisted capability ids; NEVER raw shell/docker
  capability_requirements TEXT NOT NULL DEFAULT '[]',
  memory_scopes TEXT NOT NULL DEFAULT '["mission"]',
  risk_class TEXT NOT NULL DEFAULT 'read_only' CHECK (risk_class IN ('read_only','propose','approval_required')),
  max_steps INTEGER NOT NULL DEFAULT 8,
  timeout_seconds INTEGER NOT NULL DEFAULT 120,
  token_budget INTEGER NOT NULL DEFAULT 8000,
  approval_policy TEXT NOT NULL DEFAULT 'inherit',
  output_schema TEXT NOT NULL DEFAULT '{}',
  review_policy TEXT NOT NULL DEFAULT 'independent_review',
  kind TEXT NOT NULL DEFAULT 'operational' CHECK (kind IN ('operational','simulated')),
  created_by TEXT NOT NULL DEFAULT 'aegis-core'
);

CREATE TABLE IF NOT EXISTS agent_teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  members TEXT NOT NULL DEFAULT '[]',
  policy TEXT NOT NULL DEFAULT '{}',
  budget TEXT NOT NULL DEFAULT '{}',
  enabled INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS missions (
  id TEXT PRIMARY KEY,
  principal TEXT NOT NULL,
  goal TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('created','planning','running','review','blocked','awaiting_approval','succeeded','failed','cancelled')) DEFAULT 'created',
  task_graph TEXT NOT NULL DEFAULT '{}',
  budget TEXT NOT NULL DEFAULT '{}',
  spent TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS agent_tasks (
  id TEXT PRIMARY KEY,
  mission_id TEXT NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  parent_task TEXT,
  agent_id TEXT,
  role TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  input TEXT NOT NULL DEFAULT '{}',
  output TEXT NOT NULL DEFAULT '{}',
  state TEXT NOT NULL CHECK (state IN ('pending','queued','running','review','awaiting_approval','succeeded','failed','cancelled','blocked')) DEFAULT 'pending',
  depends_on TEXT NOT NULL DEFAULT '[]',
  review_state TEXT NOT NULL DEFAULT 'none',     -- none|requested|approved|rejected
  lease_owner TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS agent_messages (
  id TEXT PRIMARY KEY,
  mission_id TEXT NOT NULL,
  task_id TEXT,
  sender TEXT NOT NULL,
  recipient TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL,                            -- delegate|request_info|submit|review_request|result|blocker|cancel|decision
  payload TEXT NOT NULL DEFAULT '{}',
  correlation_id TEXT NOT NULL DEFAULT '',
  ts TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS simulations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  engine TEXT NOT NULL DEFAULT 'none',           -- none|mirofish|oasis (adapter; runtime blocked unless verified)
  state TEXT NOT NULL CHECK (state IN ('draft','ready','running','paused','completed','failed','cancelled')) DEFAULT 'draft',
  config TEXT NOT NULL DEFAULT '{}',
  scope TEXT NOT NULL DEFAULT '{}',
  created_by TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- synthetic simulation agents are SEPARATE from operational agents; never granted AEGIS tools.
CREATE TABLE IF NOT EXISTS simulation_agents (
  id TEXT PRIMARY KEY,
  simulation_id TEXT NOT NULL REFERENCES simulations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  persona TEXT NOT NULL DEFAULT '{}',
  memory TEXT NOT NULL DEFAULT '[]',
  synthetic INTEGER NOT NULL DEFAULT 1
);
