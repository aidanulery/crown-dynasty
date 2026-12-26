#!/bin/bash
# tools/release.sh "commit message": build, run every test, audit the coasts, file the version, commit, push, make the tester copy.
set -e; cd "$(dirname "$0")/.."
node tools/build.mjs; V=$(grep -oP 'const VERSION = "pre-alpha \K[^"]+' src/game.src.html)
node tests/run.mjs > /tmp/tests.last 2>&1 || { grep 'FAIL\|Error' /tmp/tests.last; echo 'Tests failed: nothing released'; exit 1; }
node tools/audit-coast.mjs src/mapdata.js | tail -1 | tee /tmp/audit.last; grep -q '^PASS' /tmp/audit.last
grep -q -- "- $V " README.md || { echo "README has no entry for $V"; exit 1; }
sed -i -E "s/\(currently \*\*pre-alpha v[0-9.]+\*\*\)/(currently **pre-alpha $V**)/" README.md
mkdir -p "versions/$V"; cp index.html "versions/$V/index.html"
git add -A; git commit -qm "pre-alpha $V: $1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013bpLy3ZtT8wAsLD3ivQtMf"; git push -q; git log --oneline -1
mkdir -p /home/claude/release; rm -f /home/claude/release/*.html; cp index.html "/home/claude/release/Crown & Dynasty (pre-alpha $V).html"
