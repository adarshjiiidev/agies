#!/bin/sh
# Fetch everything, snapshot, and record provenance. Never destroys anything.
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/sources"
OUT="$ROOT/audits/source-snapshots"
mkdir -p "$OUT"
for repo in aegis jarvis pentagi temp-second-brain ryoku-reference pentagi-upstream; do
  d="$SRC/$repo"
  [ -d "$d/.git" ] || { echo "SKIP $repo (no checkout)"; continue; }
  echo "== $repo =="
  git -C "$d" fetch --all --tags --prune 2>&1 | tail -1 || true
  git -C "$d" submodule sync --recursive 2>&1 | tail -1 || true
  git -C "$d" submodule update --init --recursive 2>&1 | tail -1 || true
  # protected baseline branch pointing at evaluated HEAD (never pushed)
  git -C "$d" branch -f aegis-protected-baseline HEAD 2>/dev/null || true
  {
    echo "repository: $repo"
    echo "remote_url: $(git -C "$d" remote get-url origin 2>/dev/null || echo none)"
    echo "default_branch: $(git -C "$d" symbolic-ref refs/remotes/origin/HEAD 2>/dev/null | sed 's@refs/remotes/origin/@@' || echo unknown)"
    echo "head_commit: $(git -C "$d" rev-parse HEAD)"
    echo "head_describe: $(git -C "$d" describe --always --dirty --tags 2>/dev/null || true)"
    echo "local_branches:"; git -C "$d" branch --format='  %(refname:short) %(objectname:short)'
    echo "remote_branches:"; git -C "$d" branch -r --format='  %(refname:short) %(objectname:short)' | head -50
    echo "tags_count: $(git -C "$d" tag | wc -l)"
    echo "tags_latest:"; git -C "$d" tag --sort=-creatordate | head -10 | sed 's/^/  /'
    echo "worktree_status:"; git -C "$d" status --porcelain=v1 | head -20 | sed 's/^/  /'
    echo "worktree_clean: $(test -z "$(git -C "$d" status --porcelain)" && echo yes || echo no)"
    echo "submodules:"; git -C "$d" submodule status --recursive 2>/dev/null | sed 's/^/  /'
  } > "$OUT/$repo.txt"
done
echo done
