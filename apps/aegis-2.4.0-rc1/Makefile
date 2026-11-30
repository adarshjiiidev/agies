# AEGIS Unified Platform — Reproducible Build, Verification & Desktop Installation Makefile

.PHONY: setup check lint typecheck test test-backend test-frontend test-e2e api ui doctor install-desktop

setup:
	npm install

check: typecheck lint test

lint:
	npm run lint

typecheck:
	npx tsc --noEmit

test: test-backend

test-backend:
	npx --yes tsx --test src/core/aegisEngine.test.ts

test-frontend:
	npm run build

test-e2e:
	./bin/aegis doctor
	./bin/aegis overlay status
	./bin/aegis gemini status

api:
	npx tsx server.ts

ui:
	./bin/aegis desktop

doctor:
	./bin/aegis doctor

install-desktop:
	./bin/aegis install
