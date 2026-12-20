#!/usr/bin/env bash
# Run the same steps as CI locally.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
