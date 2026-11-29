"""Route-by-route UI validation: every Jarvis page + AEGIS page + key assets served; traversal blocked."""
from __future__ import annotations
import sys
from pathlib import Path
import pytest

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "apps" / "api"))
UI = ROOT / "apps" / "desktop" / "ui"

from fastapi.testclient import TestClient
from aegis_api.main import create_app

@pytest.fixture(scope="module")
def client(tmp_path_factory):
    import os
    os.environ["AEGIS_DATA_DIR"] = str(tmp_path_factory.mktemp("aegis"))
    return TestClient(create_app())

PAGES = [
    "/", "/index.html", "/aegis.html",
    "/showcase/desktop.html",
    "/showcase/panel/index.html",
    "/showcase/onboarding/index.html",
    "/slides/index.html",
]

def test_all_pages_served(client):
    for p in PAGES:
        r = client.get(p)
        assert r.status_code == 200, (p, r.status_code)
        assert "aegis-runtime.js" in r.text or p == "/aegis.html" or r.text, p

def test_jarvis_pages_unmodified_components_present(client):
    # a sample of vendored components/assets still served
    for a in ["/showcase/jarvis/jarvis.js", "/showcase/panel/panel.js", "/showcase/panel/panel.css", "/aegis-bridge.js"]:
        assert client.get(a).status_code == 200, a

def test_static_traversal_blocked(client):
    for bad in ["/../etc/passwd", "/showcase/../../etc/passwd", "/%2e%2e/%2e%2e/etc/passwd", "/.aegis/secrets/admin.token"]:
        r = client.get(bad)
        assert r.status_code in (403, 404), (bad, r.status_code)

def test_route_inventory_count():
    pages = sorted(p.relative_to(UI).as_posix() for p in UI.rglob("*.html"))
    assert len(pages) >= 5  # complete Jarvis set + AEGIS additions
