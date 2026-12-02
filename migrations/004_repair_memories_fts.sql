-- Additive idempotent repair for memories_fts when upgrading pre-001 databases
-- where memories_fts lacked the `mid` column expected by MemoryStore.
DROP TABLE IF EXISTS memories_fts;
CREATE VIRTUAL TABLE memories_fts USING fts5(mid, content);
INSERT INTO memories_fts(mid, content)
SELECT id, content FROM memories WHERE state != 'deleted' AND content IS NOT NULL;
