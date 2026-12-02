# 06 — Memory Retrieval

- **Implementation:** `SecondBrainAdapter.search()` and `compileContext()` query FastAPI `/api/v1/memory` and `/api/v1/memory/context`.
- **Natural-Language Retrieval:** `"What do you remember about me?"` and `"What do you know about <topic>?"` in `ConversationEngine` return stored memory IDs, kinds, and content.
- **Correction & Deletion:** `Memory` tab (`Del` button -> `memory.forget`) and `"Forget <id>"` / `memory.correct` update/remove records directly in FastAPI.
- **Status:** `PASS_AUTOMATED_TESTED`.
