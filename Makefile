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

# ===========================================================================
# Merged from incoming AEGIS-2.4.0-ryoku-rc1 (nothing above removed).
# Original repo targets (setup/test/build/api/openapi/ryoku-validate) preserved.
# NOTE: repo `api` target binds 127.0.0.1:8765; on a machine where 8765 is
# already owned we DON'T run it. Integrated Target B service uses 8770 below.
# ===========================================================================

.PHONY: aegis-rc1-app aegis-rc1-test aegis-rc1-lint aegis-rc1-api aegis-rc1-install aegis-rc1-ryoku-validate

# incoming isolated React app (apps/aegis-2.4.0-rc1)
aegis-rc1-app:
	cd apps/aegis-2.4.0-rc1 && npm run build

aegis-rc1-test:
	cd apps/aegis-2.4.0-rc1 && npm test

aegis-rc1-lint:
	cd apps/aegis-2.4.0-rc1 && npm run lint

# FastAPI authority + incoming app + authenticated /api/aegis adapter on 8770 (loopback only; never 8765)
aegis-rc1-api:
	AEGIS_HOST=127.0.0.1 AEGIS_PORT=8770 PYTHONPATH=apps/api .venv/bin/python -m uvicorn aegis_rc1_adapter:app --host 127.0.0.1 --port 8770

aegis-rc1-install:
	scripts/aegis-target-b-install-ryoku.sh

aegis-rc1-ryoku-validate:
	ryoku plugin validate apps/aegis-2.4.0-rc1/integrations/ryoku/ryoku-plugins/aegis
	ryoku plugin validate integrations/ryoku/plugin

# incoming standalone app targets remain available inside apps/aegis-2.4.0-rc1/Makefile

# incoming Makefile targets, namespaced + adapted (repo targets not removed; apps/aegis-2.4.0-rc1/Makefile preserved intact)
.PHONY: rc1-setup rc1-check rc1-lint rc1-typecheck rc1-test-backend rc1-test-frontend rc1-doctor
rc1-setup:
	cd apps/aegis-2.4.0-rc1 && npm install
rc1-check: rc1-typecheck rc1-lint rc1-test-backend rc1-test-frontend
rc1-lint: aegis-rc1-lint
rc1-typecheck:
	cd apps/aegis-2.4.0-rc1 && npx tsc --noEmit
rc1-test-backend: aegis-rc1-test
rc1-test-frontend: aegis-rc1-app
rc1-doctor:
	cd apps/aegis-2.4.0-rc1 && ./bin/aegis doctor
