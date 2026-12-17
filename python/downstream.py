"""The unreliable downstream service. Do not edit.

flaky_send either returns a delivery receipt or raises one of the errors below.
Pass a seeded random.Random for reproducible behaviour, or a `script` (a list
of outcomes consumed in order) for fully controlled tests.

A script entry is "ok", or an exception instance to raise.
"""
import random
from dataclasses import dataclass

KNOWN_CHANNELS = {"general", "alerts", "ops"}


class DownstreamError(Exception):
    pass


class Timeout(DownstreamError):
    """No response. The message MAY or MAY NOT have been delivered."""


class ServerError(DownstreamError):
    """5xx. Transient."""

    def __init__(self, status: int = 503):
        super().__init__(f"server error {status}")
        self.status = status


class ClientError(DownstreamError):
    """4xx (not 429). Permanent, e.g. unknown channel."""

    def __init__(self, status: int = 404, detail: str = "unknown channel"):
        super().__init__(f"client error {status}: {detail}")
        self.status = status
        self.detail = detail


class RateLimited(DownstreamError):
    """429 with a Retry-After value in seconds."""

    def __init__(self, retry_after: float):
        super().__init__(f"rate limited, retry after {retry_after}s")
        self.retry_after = retry_after


@dataclass
class Receipt:
    message_id: str


class FlakySender:
    def __init__(self, rng: random.Random | None = None, script: list | None = None, clock=None,
                 latency: float = 0.5):
        self.rng = rng or random.Random(0)
        self.script = list(script) if script is not None else None
        self.clock = clock
        self.latency = latency  # simulated seconds per call (advances a FakeClock)
        self.calls = 0
        self.delivered: list[tuple[str, str]] = []  # what actually reached people

    async def __call__(self, channel: str, message: str) -> Receipt:
        self.calls += 1
        if self.clock is not None:
            await self.clock.sleep(self.latency)
        if channel not in KNOWN_CHANNELS:
            raise ClientError(404, f"unknown channel '{channel}'")
        outcome = self._next_outcome()
        if isinstance(outcome, Exception):
            raise outcome
        self.delivered.append((channel, message))
        return Receipt(message_id=f"msg-{len(self.delivered)}")

    def _next_outcome(self):
        if self.script is not None:
            return self.script.pop(0) if self.script else "ok"
        r = self.rng.random()
        if r < 0.50:
            return "ok"
        if r < 0.70:
            return ServerError(503)
        if r < 0.85:
            return Timeout()
        return RateLimited(retry_after=self.rng.choice([1, 2, 5, 30]))
