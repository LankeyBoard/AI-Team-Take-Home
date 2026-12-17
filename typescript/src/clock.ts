// Injectable clock. Do not edit.
//
// Production uses RealClock. Tests use FakeClock, where sleep() just advances
// time instantly, so tests never really wait. Times are in seconds.

export interface Clock {
  now(): number;
  sleep(seconds: number): Promise<void>;
}

export class RealClock implements Clock {
  now(): number {
    return performance.now() / 1000;
  }
  sleep(seconds: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, Math.max(0, seconds) * 1000));
  }
}

export class FakeClock implements Clock {
  constructor(private t = 0) {}
  now(): number {
    return this.t;
  }
  async sleep(seconds: number): Promise<void> {
    this.t += Math.max(0, seconds);
  }
}
