#!/usr/bin/env bash
set -eu

gh repo list 2i2c-org --json name --limit=512 --jq '.[].name | select(startswith("ghub-"))' | grep -v "ghub-tool-gallery" > names.txt
