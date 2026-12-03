# 09 — Memory & Skills

- Canonical user memory remains in AEGIS `MemoryStore` (`/api/v1/memory*`, `SecondBrainAdapter`), with conflict detection, provenance, approval/rejection, and secret blocking.
- Compact UI `Memory` tab supports search, draft save, candidate approval/rejection, and deletion.
- Hermes skills (`/v1/skills`) are discovered via `hermes.capabilities` and kept distinct from AEGIS personal memory.
