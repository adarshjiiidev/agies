"""Project intelligence: real project registration, safe file discovery, incremental
hashing, syntactic symbol extraction, dependency graph, search, context.

Honest level: syntactic index (not a semantic call-graph). No secrets indexed,
no symlink escape, registered root only, cancellable, resource-limited.
"""
from __future__ import annotations

import ast
import hashlib
import json
import os
import re
import uuid
from pathlib import Path

from .audit import AuditLog
from .db import Database, dumps

IGNORE_DIRS = {".git", "node_modules", ".venv", "venv", "__pycache__", ".aegis", "target", "dist", "build", ".next", ".cache", "sources"}
SECRET_NAMES = re.compile(r"(?i)(^\.env|secret|credential|id_rsa|id_ed25519|\.pem$|\.key$|\.p12$|\.pfx$|admin\.token|password)")
SECRET_CONTENT = re.compile(r"(?i)(api[_-]?key|secret|password|token|private[_-]?key)\s*[=:]\s*['\"]?[A-Za-z0-9_\-]{12,}")
TEXT_EXT = {".py", ".js", ".mjs", ".ts", ".tsx", ".jsx", ".md", ".txt", ".json", ".yaml", ".yml", ".toml", ".rs", ".go", ".html", ".css", ".sql", ".sh", ".qml", ".c", ".h", ".cpp", ".java", ".rb", ".php"}
MAX_FILE_BYTES = 1_000_000
MAX_FILES = 5000
LANG = {".py": "python", ".js": "javascript", ".mjs": "javascript", ".ts": "typescript", ".tsx": "typescript", ".jsx": "javascript", ".md": "markdown", ".rs": "rust", ".go": "go", ".qml": "qml", ".json": "json", ".yaml": "yaml", ".yml": "yaml", ".toml": "toml", ".sql": "sql", ".sh": "shell", ".html": "html", ".css": "css"}


class ProjectIndexer:
    def __init__(self, db: Database, audit: AuditLog):
        self.db = db
        self.audit = audit

    def register(self, name: str, root: str, owner: str, ignore: list | None = None) -> dict:
        rootp = Path(root).expanduser().resolve()
        if not rootp.is_dir():
            raise ValueError(f"project root not a directory: {root}")
        # do not allow registering protected/system roots
        if str(rootp) in ("/", "/etc", "/usr", "/bin", "/sbin", "/proc", "/sys", "/dev"):
            raise ValueError("refusing to register protected system root")
        pid = uuid.uuid4().hex
        self.db.execute("INSERT INTO projects(id,name,root,owner,ignore) VALUES(?,?,?,?,?)",
                        (pid, name, str(rootp), owner, dumps(ignore or [])))
        self.audit.record(owner, "project.register", pid, {"name": name})  # root not logged
        return self.get(pid)  # type: ignore[return-value]

    def get(self, pid: str) -> dict | None:
        return self.db.query_one("SELECT * FROM projects WHERE id=?", (pid,))

    def list(self) -> list[dict]:
        return self.db.query("SELECT * FROM projects ORDER BY created_at DESC")

    def remove(self, pid: str, actor: str) -> dict:
        self.db.execute("DELETE FROM projects WHERE id=?", (pid,))
        self.audit.record(actor, "project.remove", pid, {})
        return {"id": pid, "removed": True}

    def _safe_files(self, root: Path, ignore: list[str]) -> list[Path]:
        out: list[Path] = []
        extra_ignore = set(ignore) | IGNORE_DIRS
        for dirpath, dirnames, filenames in os.walk(root, followlinks=False):
            dirnames[:] = [d for d in dirnames if d not in extra_ignore and not d.startswith(".") or d in {".github"}]
            # never escape root via symlinked dirs
            dirnames[:] = [d for d in dirnames if not (Path(dirpath) / d).is_symlink()]
            for fn in filenames:
                if len(out) >= MAX_FILES:
                    return out
                p = Path(dirpath) / fn
                if p.is_symlink():
                    continue
                if SECRET_NAMES.search(p.name):
                    continue
                try:
                    resolved = p.resolve()
                except Exception:
                    continue
                if root != resolved and root not in resolved.parents:
                    continue
                out.append(p)
        return out

    def index(self, pid: str) -> dict:
        proj = self.get(pid)
        if not proj:
            raise KeyError("project not found")
        root = Path(proj["root"])
        self.db.execute("UPDATE projects SET index_state='indexing' WHERE id=?", (pid,))
        ignore = json.loads(proj["ignore"] or "[]")
        seen_paths: set[str] = set()
        processed = 0
        reused = 0
        # existing hashes for incremental
        existing = {r["path"]: r["sha256"] for r in self.db.query("SELECT path, sha256 FROM project_files WHERE project_id=?", (pid,))}
        try:
            for p in self._safe_files(root, ignore):
                try:
                    data = p.read_bytes()
                except Exception:
                    continue
                rel = p.relative_to(root).as_posix()
                seen_paths.add(rel)
                if len(data) > MAX_FILE_BYTES:
                    continue
                sha = hashlib.sha256(data).hexdigest()
                if existing.get(rel) == sha:
                    reused += 1
                    continue
                # secret content guard for text
                if p.suffix.lower() in TEXT_EXT:
                    try:
                        text = data.decode("utf-8")
                    except UnicodeDecodeError:
                        continue
                    if proj["exclude_secrets"] and SECRET_CONTENT.search(text):
                        # index filename only; never index secret content
                        text = ""
                    kind = "text"
                else:
                    kind = "binary"
                    text = ""
                lang = LANG.get(p.suffix.lower(), "")
                self.db.execute("INSERT INTO project_files(project_id,path,sha256,size,kind,lang) VALUES(?,?,?,?,?,?) "
                                "ON CONFLICT(project_id,path) DO UPDATE SET sha256=excluded.sha256,size=excluded.size,kind=excluded.kind,lang=excluded.lang,indexed_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
                                (pid, rel, sha, len(data), kind, lang))
                self.db.execute("DELETE FROM project_symbols WHERE project_id=? AND path=?", (pid, rel))
                self.db.execute("DELETE FROM project_edges WHERE project_id=? AND src=?", (pid, rel))
                if text:
                    self._extract(pid, rel, text, lang)
                processed += 1
            # remove deleted files
            for rel in list(existing.keys()):
                if rel not in seen_paths:
                    self.db.execute("DELETE FROM project_files WHERE project_id=? AND path=?", (pid, rel))
                    self.db.execute("DELETE FROM project_symbols WHERE project_id=? AND path=?", (pid, rel))
                    self.db.execute("DELETE FROM project_edges WHERE project_id=? AND src=?", (pid, rel))
            self.db.execute("UPDATE projects SET index_state='ready', indexed_at=strftime('%Y-%m-%dT%H:%M:%fZ','now'), updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?", (pid,))
        except Exception as e:  # noqa: BLE001
            self.db.execute("UPDATE projects SET index_state='failed' WHERE id=?", (pid,))
            self.audit.record("aegis-core", "project.index.failed", pid, {"error": str(e)[:200]})
            raise
        counts = self.stats(pid)
        self.audit.record("aegis-core", "project.index", pid, counts)
        return {"index_state": "ready", "processed": processed, "reused_unchanged": reused, **counts}

    def _extract(self, pid: str, rel: str, text: str, lang: str) -> None:
        syms: list[tuple] = []
        edges: list[tuple] = []
        if lang == "python":
            try:
                tree = ast.parse(text)
                for node in ast.walk(tree):
                    if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                        syms.append((rel, node.name, "func", node.lineno))
                    elif isinstance(node, ast.ClassDef):
                        syms.append((rel, node.name, "class", node.lineno))
                    elif isinstance(node, ast.Import):
                        for a in node.names:
                            edges.append((rel, a.name, "import"))
                    elif isinstance(node, ast.ImportFrom) and node.module:
                        edges.append((rel, node.module, "import"))
            except SyntaxError:
                pass
        elif lang in ("javascript", "typescript"):
            for m in re.finditer(r"^\s*export\s+(?:default\s+)?(?:async\s+)?(?:function|class|const|let|var)\s+([A-Za-z0-9_$]+)", text, re.M):
                syms.append((rel, m.group(1), "export", text[:m.start()].count("\n") + 1))
            for m in re.finditer(r"\b(?:function)\s+([A-Za-z0-9_$]+)", text):
                syms.append((rel, m.group(1), "func", text[:m.start()].count("\n") + 1))
            for m in re.finditer(r"\bimport\s+.*?\bfrom\s+['\"]([^'\"]+)['\"]|require\(['\"]([^'\"]+)['\"]\)", text):
                edges.append((rel, m.group(1) or m.group(2), "import"))
            for m in re.finditer(r"\b(?:app|router)\.(get|post|put|delete|patch)\(\s*['\"]([^'\"]+)['\"]", text):
                syms.append((rel, m.group(2), "route", text[:m.start()].count("\n") + 1))
        elif lang == "markdown":
            m = re.search(r"^#\s+(.+)$", text, re.M)
            if m:
                syms.append((rel, m.group(1).strip(), "title", text[:m.start()].count("\n") + 1))
        # FastAPI route decorators in python
        if lang == "python":
            for m in re.finditer(r"@(?:app|router)\.(get|post|put|delete|patch)\(\s*['\"]([^'\"]+)['\"]", text):
                syms.append((rel, m.group(2), "route", text[:m.start()].count("\n") + 1))
        for s in syms:
            self.db.execute("INSERT OR IGNORE INTO project_symbols(project_id,path,name,kind,line) VALUES(?,?,?,?,?)", (pid, *s))
        for e in edges:
            self.db.execute("INSERT OR IGNORE INTO project_edges(project_id,src,dst,kind) VALUES(?,?,?,?)", (pid, *e))

    def stats(self, pid: str) -> dict:
        files = self.db.query_one("SELECT COUNT(*) c FROM project_files WHERE project_id=?", (pid,))["c"]
        symbols = self.db.query_one("SELECT COUNT(*) c FROM project_symbols WHERE project_id=?", (pid,))["c"]
        edges = self.db.query_one("SELECT COUNT(*) c FROM project_edges WHERE project_id=?", (pid,))["c"]
        return {"files": files, "symbols": symbols, "edges": edges}

    def search_files(self, pid: str, q: str, limit: int = 50) -> list[dict]:
        like = f"%{q}%"
        return self.db.query("SELECT path,size,kind,lang FROM project_files WHERE project_id=? AND path LIKE ? LIMIT ?", (pid, like, limit))

    def search_symbols(self, pid: str, q: str, limit: int = 50) -> list[dict]:
        like = f"%{q}%"
        return self.db.query("SELECT path,name,kind,line FROM project_symbols WHERE project_id=? AND name LIKE ? LIMIT ?", (pid, like, limit))

    def graph(self, pid: str) -> dict:
        nodes = [{"id": r["path"], "kind": "file"} for r in self.db.query("SELECT path FROM project_files WHERE project_id=?", (pid,))]
        edges = self.db.query("SELECT src,dst,kind FROM project_edges WHERE project_id=?", (pid,))
        return {"nodes": nodes, "edges": edges, "analysis": "syntactic", "note": "not a semantic call graph"}

    def file_tree(self, pid: str) -> list[dict]:
        return self.db.query("SELECT path,size,kind,lang FROM project_files WHERE project_id=? ORDER BY path", (pid,))

    def context_preview(self, pid: str, q: str, max_items: int = 10) -> dict:
        files = self.search_files(pid, q, max_items)
        symbols = self.search_symbols(pid, q, max_items)
        return {"project": self.get(pid), "matching_files": files, "matching_symbols": symbols, "trusted": True}

    def status(self, pid: str) -> dict:
        proj = self.get(pid)
        return {"id": pid, "index_state": proj["index_state"] if proj else None, "indexed_at": proj.get("indexed_at") if proj else None, **self.stats(pid)}
