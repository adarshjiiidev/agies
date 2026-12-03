# 14 — GitHub & Project Workflow (Trade Bharat Acceptance Flow)

- `aegis-mcp-bridge.mjs` implements `aegis_github_search_repos` (`SAFE`), `aegis_github_inspect_repo` (`SAFE`), and `aegis_github_clone_repo` (`ASK`).
- `aegis_github_search_repos` checks the authenticated `gh` user first (`adarshjiiidev`), then falls back to `gh search repos`.
- `aegis_github_clone_repo` validates `<owner>/<repo>`, enforces `/home/adarshjii/Projects/<dest>` without traversal, refuses overwriting existing directories (`destination_already_exists`), clones via `gh repo clone`, and inspects `HEAD` commit, branch, file tree, and `README.md` without executing untrusted setup scripts.
