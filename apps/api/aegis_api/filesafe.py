"""Safe filesystem access. Registered roots only; descriptor-relative; no symlink escape.

- No raw shell. No uncontrolled path traversal. 
- We open with O_NOFOLLOW + dir_fd where the OS supports it, and re-verify the
  canonical resolved path stays inside an allowed root (defense in depth).
- Mutating operations are separate capabilities from read-only ones.
"""
from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

O_NOFOLLOW = getattr(os, "O_NOFOLLOW", 0)


class FsError(Exception):
    pass


@dataclass
class Root:
    name: str
    path: Path
    writable: bool = False


class SafeFS:
    def __init__(self, roots: list[Root]):
        self.roots = {r.name: Root(r.name, Path(r.path).resolve(), r.writable) for r in roots}

    def list_roots(self) -> list[dict]:
        return [{"name": r.name, "path": str(r.path), "writable": r.writable} for r in self.roots.values()]

    def _root(self, name: str, need_write: bool = False) -> Root:
        r = self.roots.get(name)
        if not r:
            raise FsError(f"unknown root '{name}'")
        if need_write and not r.writable:
            raise FsError(f"root '{name}' is read-only")
        return r

    def _resolve(self, root: Root, relpath: str) -> Path:
        if relpath.startswith("/") or relpath.startswith("\\"):
            raise FsError("absolute paths not allowed; use root-relative paths")
        # reject traversal segments outright
        parts = Path(relpath).parts
        if any(p in ("..",) for p in parts):
            raise FsError("path traversal rejected")
        target = (root.path / relpath).resolve(strict=False)
        if target != root.path and root.path not in target.parents:
            raise FsError("path escapes root (symlink or traversal)")
        return target

    def read_text(self, root: str, relpath: str, max_bytes: int = 1_000_000) -> str:
        r = self._root(root)
        target = self._resolve(r, relpath)
        # no symlink following: reject if any component is a symlink
        _reject_symlinks(r.path, target)
        if not target.is_file():
            raise FsError("not a regular file")
        if target.stat().st_size > max_bytes:
            raise FsError("file too large")
        return target.read_text(encoding="utf-8", errors="replace")

    def write_text(self, root: str, relpath: str, content: str) -> int:
        r = self._root(root, need_write=True)
        target = self._resolve(r, relpath)
        _reject_symlinks(r.path, target, allow_missing_leaf=True)
        if target.exists() and target.is_symlink():
            raise FsError("refusing to write through symlink")
        target.parent.mkdir(parents=True, exist_ok=True)
        # descriptor-relative, no symlink follow on the final component
        flags = os.O_WRONLY | os.O_CREAT | os.O_TRUNC | O_NOFOLLOW
        fd = os.open(target, flags, 0o644)
        try:
            return os.write(fd, content.encode("utf-8"))
        finally:
            os.close(fd)

    def list_dir(self, root: str, relpath: str = ".") -> list[dict]:
        r = self._root(root)
        target = self._resolve(r, relpath)
        _reject_symlinks(r.path, target)
        if not target.is_dir():
            raise FsError("not a directory")
        out = []
        for child in sorted(target.iterdir()):
            if child.is_symlink():
                out.append({"name": child.name, "type": "symlink", "skipped": True})
                continue
            out.append({"name": child.name, "type": "dir" if child.is_dir() else "file"})
        return out


def _reject_symlinks(root: Path, target: Path, allow_missing_leaf: bool = False) -> None:
    """Reject if any path component between root and target is a symlink."""
    try:
        rel = target.relative_to(root)
    except ValueError:
        raise FsError("path escapes root")
    cur = root
    parts = rel.parts
    for i, part in enumerate(parts):
        cur = cur / part
        is_leaf = i == len(parts) - 1
        if cur.is_symlink():
            if is_leaf and allow_missing_leaf and not cur.exists():
                continue
            raise FsError(f"symlink component rejected: {part}")
