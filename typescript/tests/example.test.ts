// Shows how to drive the downstream deterministically in tests. Add your own.
import { expect, test } from "vitest";
import { FakeClock } from "../src/clock.js";
import { FlakySender, RateLimited, ServerError } from "../src/downstream.js";

test("scripted downstream and fake clock", async () => {
  const clock = new FakeClock();
  const sender = new FlakySender({ script: [new ServerError(503), new RateLimited(2), "ok"], clock });

  await expect(sender.send("general", "hi")).rejects.toBeInstanceOf(ServerError);
  await expect(sender.send("general", "hi")).rejects.toBeInstanceOf(RateLimited);
  const receipt = await sender.send("general", "hi");

  expect(receipt.messageId).toBe("msg-1");
  expect(sender.delivered).toEqual([["general", "hi"]]);
  expect(clock.now()).toBe(1.5); // 3 calls x 0.5s simulated latency, no real waiting
});
