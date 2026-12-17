"""Injectable clock. Do not edit.

Production uses RealClock. Tests use FakeClock, where sleep() just advances
time instantly, so tests never really wait.
"""
import asyncio
import time


class RealClock:
    def now(self) -> float:
        return time.monotonic()

    async def sleep(self, seconds: float) -> None:
        await asyncio.sleep(seconds)


class FakeClock:
    def __init__(self, start: float = 0.0):
        self._now = start

    def now(self) -> float:
        return self._now

    async def sleep(self, seconds: float) -> None:
        self._now += max(0.0, seconds)
