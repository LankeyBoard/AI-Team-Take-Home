"""MCP server. This is yours to edit.

Run:  uv run python server.py     (stdio transport)
Inspect interactively:  uv run mcp dev server.py

`hello` below only shows the shape of a tool: a decorated function whose
signature and docstring become the schema and description the agent sees.
Delete it, keep it, or build whatever tools you think the agent needs.
Put logic in your own modules and import it here.
"""
from mcp.server.fastmcp import FastMCP

from clock import RealClock
from downstream import FlakySender

mcp = FastMCP("notifications")

clock = RealClock()
flaky_send = FlakySender(clock=clock)  # the unreliable downstream; see downstream.py


@mcp.tool()
def hello(name: str) -> str:
    """Example tool. Greets someone by name."""
    return f"Hello, {name}!"


if __name__ == "__main__":
    mcp.run()
