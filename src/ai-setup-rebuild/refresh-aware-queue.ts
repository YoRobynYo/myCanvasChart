export class RefreshAwareQueue<T> {
  private paused = false;
  private readonly pending: T[] = [];
  private tail: Promise<void> = Promise.resolve();
  private readonly run: (item: T) => Promise<void>;

  constructor(run: (item: T) => Promise<void>) {
    this.run = run;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) return;

    while (this.pending.length > 0) {
      this.enqueue(this.pending.shift()!);
    }
  }

  submit(item: T): void {
    if (this.paused) {
      this.pending.push(item);
      return;
    }
    this.enqueue(item);
  }

  private enqueue(item: T): void {
    this.tail = this.tail.then(() => this.run(item));
  }
}
