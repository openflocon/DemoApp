#!/bin/zsh
# V3 terminal take: start a clean Claude Code session for the camera (Flocon MCP only, no user plugins/settings).
# Run it yourself in a fresh Terminal window, from the repo root: video/scripts/flows/v3-claude.sh
cd "${0:A:h}/../../.." || exit 1
clear
exec claude --setting-sources project,local --strict-mcp-config --mcp-config .mcp.json --allowedTools "mcp__flocon__*"
