#!/bin/bash
# Commits every change. Use: ./scripts/commit.sh "What I changed"
cd "$(dirname "$0")/.." || exit 1
git add -A
git commit -m "${1:-save changes}"
