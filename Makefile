.PHONY: setup test build api cli openapi ryoku-validate
setup:
	python3 -m venv .venv && .venv/bin/pip install -e packages/contracts -e apps/api -e apps/cli
test:
	PYTHONPATH=apps/api .venv/bin/python -m pytest apps/api/tests -q
api:
	AEGIS_HOST=127.0.0.1 AEGIS_PORT=8765 PYTHONPATH=apps/api .venv/bin/python -m uvicorn aegis_api.main:app --host 127.0.0.1 --port 8765
openapi:
	PYTHONPATH=apps/api .venv/bin/python -c "import json;from aegis_api.main import app;json.dump(app.openapi(),open('packages/contracts/openapi.json','w'),indent=2)"
ryoku-validate:
	ryoku plugin validate integrations/ryoku/plugin
build: test openapi
