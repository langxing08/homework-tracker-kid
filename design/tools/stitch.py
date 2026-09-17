#!/usr/bin/env python3
"""Minimal Stitch MCP caller for the Homework Tracker design stage.

Usage:
    python3 stitch.py list_tools
    python3 stitch.py call <tool_name> <args_json_file>
    python3 stitch.py call <tool_name> -        # read args JSON from stdin

Reads STITCH_API_KEY from $HERMES_HOME/.env (or ~/.hermes/profiles/moying/.env).
Never prints the key.
"""
import json
import os
import sys
import urllib.request
from pathlib import Path

ENDPOINT = "https://stitch.googleapis.com/mcp"


def load_key() -> str:
    env = os.environ.get("STITCH_API_KEY")
    if env:
        return env
    home = os.environ.get("HERMES_HOME") or str(Path.home() / ".hermes" / "profiles" / "moying")
    env_file = Path(home) / ".env"
    for line in env_file.read_text(encoding="utf-8").splitlines():
        if line.startswith("STITCH_API_KEY="):
            return line.split("=", 1)[1].strip().strip("'\"")
    raise SystemExit("STITCH_API_KEY not found")


def rpc(method: str, params: dict, timeout: int = 600) -> dict:
    body = json.dumps(
        {"jsonrpc": "2.0", "id": 1, "method": method, "params": params}
    ).encode()
    req = urllib.request.Request(
        ENDPOINT,
        data=body,
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
            "X-Goog-Api-Key": load_key(),
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read().decode("utf-8")
    if raw.startswith("event:") or "\ndata:" in raw:
        for line in raw.splitlines():
            if line.startswith("data:"):
                raw = line[5:].strip()
                break
    return json.loads(raw)


def call_tool(name: str, args: dict, timeout: int = 600) -> dict:
    return rpc("tools/call", {"name": name, "arguments": args}, timeout=timeout)


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    cmd = sys.argv[1]
    if cmd == "list_tools":
        out = rpc("tools/list", {})
        for t in out["result"]["tools"]:
            print(t["name"])
        return
    if cmd == "call":
        tool = sys.argv[2]
        src = sys.argv[3]
        args = json.loads(sys.stdin.read() if src == "-" else Path(src).read_text(encoding="utf-8"))
        out = call_tool(tool, args)
        print(json.dumps(out, ensure_ascii=False, indent=2))
        return
    raise SystemExit(__doc__)


if __name__ == "__main__":
    main()
