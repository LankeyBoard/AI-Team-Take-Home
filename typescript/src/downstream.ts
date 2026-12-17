// The unreliable downstream service. Do not edit.
//
// flakySend either returns a delivery receipt or throws one of the errors below.
// Pass a seed for reproducible behaviour, or a `script` (a list of outcomes
// consumed in order) for fully controlled tests.
//
// A script entry is "ok", or an Error instance to throw.

import type { Clock } from "./clock.js";

export const KNOWN_CHANNELS = new Set(["general", "alerts", "ops"]);

export class DownstreamError extends Error {}

/** No response. The message MAY or MAY NOT have been delivered. */
export class Timeout extends DownstreamError {
  constructor() {
    super("timeout");
  }
}

/** 5xx. Transient. */
export class ServerError extends DownstreamError {
  constructor(public status = 503) {
    super(`server error ${status}`);
  }
}

/** 4xx (not 429). Permanent, e.g. unknown channel. */
export class ClientError extends DownstreamError {
  constructor(public status = 404, public detail = "unknown channel") {
    super(`client error ${status}: ${detail}`);
  }
}

/** 429 with a Retry-After value in seconds. */
export class RateLimited extends DownstreamError {
  constructor(public retryAfter: number) {
    super(`rate limited, retry after ${retryAfter}s`);
  }
}

export interface Receipt {
  messageId: string;
}

export type Outcome = "ok" | Error;

// Small seeded PRNG (mulberry32) so runs are reproducible.
function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface FlakySenderOptions {
  seed?: number;
  script?: Outcome[];
  clock?: Clock;
  /** simulated seconds per call (advances a FakeClock) */
  latency?: number;
}

export class FlakySender {
  calls = 0;
  /** what actually reached people */
  delivered: Array<[channel: string, message: string]> = [];
  private rand: () => number;
  private script?: Outcome[];
  private clock?: Clock;
  private latency: number;

  constructor(opts: FlakySenderOptions = {}) {
    this.rand = seededRandom(opts.seed ?? 0);
    this.script = opts.script ? [...opts.script] : undefined;
    this.clock = opts.clock;
    this.latency = opts.latency ?? 0.5;
  }

  /** Callable: `await send("general", "hi")` */
  send = async (channel: string, message: string): Promise<Receipt> => {
    this.calls++;
    if (this.clock) await this.clock.sleep(this.latency);
    if (!KNOWN_CHANNELS.has(channel)) {
      throw new ClientError(404, `unknown channel '${channel}'`);
    }
    const outcome = this.nextOutcome();
    if (outcome instanceof Error) throw outcome;
    this.delivered.push([channel, message]);
    return { messageId: `msg-${this.delivered.length}` };
  };

  private nextOutcome(): Outcome {
    if (this.script) return this.script.length ? this.script.shift()! : "ok";
    const r = this.rand();
    if (r < 0.5) return "ok";
    if (r < 0.7) return new ServerError(503);
    if (r < 0.85) return new Timeout();
    const choices = [1, 2, 5, 30];
    return new RateLimited(choices[Math.floor(this.rand() * choices.length)]);
  }
}
