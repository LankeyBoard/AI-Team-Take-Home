# Take-home skeleton (Python)

Setup (needs Python 3.13 and [uv](https://docs.astral.sh/uv/)):

    uv sync
    uv run pytest

Files:
- `server.py`     — MCP server with one example `hello` tool. Yours to edit. Try it with `uv run mcp dev server.py`
- `downstream.py` — the flaky service you call. Read it, don't edit it.
- `clock.py`      — injectable clock (`FakeClock` makes tests instant)
- `tests/`        — one example showing a scripted downstream and the fake clock

Add your own modules as you see fit. Time limit: about 60 minutes. See the brief for scope.
