# 06 — Personal Memory and Second Brain

- **UI (`App.tsx` Memory tab):** Displays `state` (`candidate` / `approved` / `rejected`), `trust`, `kind`, and `id`; provides `Approve` (`memory.approve`), `Reject` (`memory.reject`), and `Del` (`memory.forget`) controls so candidates are never misrepresented as approved memories.
- **Backend:** FastAPI `/api/v1/memory` (`memory_r.py`, `memory.py`) with `memories_fts(mid, content)` repaired.
