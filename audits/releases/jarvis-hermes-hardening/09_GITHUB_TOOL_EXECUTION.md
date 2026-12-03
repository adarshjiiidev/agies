# 09 — GitHub Tool Execution

- `aegis_github_search_repos` (`SAFE`): queries authenticated `gh` user first (`adarshjiiidev`), falling back to `gh search repos`, preserving `isPrivate` visibility.
- `aegis_github_inspect_repo` (`SAFE`): verifies owner, repo, `visibility`, `defaultBranchRef`, `url`, and description.
- `aegis_github_clone_repo` (`ASK`): validates `<owner>/<repo>` and `dest_name`, enforces `/home/adarshjii/Projects` root, rejects symlinks (`lstatSync`), refuses overwriting existing folders, prevents concurrent clone races, uses `execFile('gh', ['repo', 'clone', ...])` argument arrays, cleans up partial dirs on failure, and verifies `HEAD` commit + branch + `README.md`.
