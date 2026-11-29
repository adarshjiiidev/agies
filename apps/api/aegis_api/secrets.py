"""Protected local secret store. Secrets never go to the DB, logs, audit, or browser.

Backed by files with 0600 perms under a 0700 directory. (No plaintext keys in
frontend bundles.) A system keyring can be layered on; this is the local floor.
"""
from __future__ import annotations

import os
import re
from pathlib import Path

_NAME = re.compile(r"^[A-Za-z0-9_.-]{1,128}$")


class SecretStore:
    def __init__(self, directory: Path):
        self.dir = directory
        self.dir.mkdir(parents=True, exist_ok=True)
        os.chmod(self.dir, 0o700)

    def _path(self, name: str) -> Path:
        if not _NAME.match(name):
            raise ValueError("invalid secret name")
        return self.dir / name

    def set(self, name: str, value: str) -> None:
        p = self._path(name)
        fd = os.open(p, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        try:
            os.write(fd, value.encode())
        finally:
            os.close(fd)
        os.chmod(p, 0o600)

    def get(self, name: str) -> str | None:
        p = self._path(name)
        if not p.exists():
            return None
        return p.read_text()

    def exists(self, name: str) -> bool:
        return self._path(name).exists()

    def delete(self, name: str) -> None:
        p = self._path(name)
        if p.exists():
            p.unlink()
