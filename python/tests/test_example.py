"""Shows how to drive the downstream deterministically in tests. Add your own."""
import asyncio

import pytest

from clock import FakeClock
from downstream import FlakySender, RateLimited, ServerError


def test_scripted_downstream_and_fake_clock():
    clock = FakeClock()
    send = FlakySender(script=[ServerError(503), RateLimited(2), "ok"], clock=clock)

    async def go():
        with pytest.raises(ServerError):
            await send("general", "hi")
        with pytest.raises(RateLimited):
            await send("general", "hi")
        return await send("general", "hi")

    receipt = asyncio.run(go())
    assert receipt.message_id == "msg-1"
    assert send.delivered == [("general", "hi")]
    assert clock.now() == 1.5  # 3 calls x 0.5s simulated latency, no real waiting
