import { Injectable, computed, signal } from '@angular/core';

/**
 * How many API calls are running right now (task 36). The shell shows a thin progress bar
 * while it's above zero. A counter, not a boolean: with 3 parallel calls the bar must stay
 * until the LAST one finishes, not disappear after the first.
 */
@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly pending = signal(0);

  readonly isLoading = computed(() => this.pending() > 0);

  start(): void {
    this.pending.update((n) => n + 1);
  }

  stop(): void {
    this.pending.update((n) => Math.max(0, n - 1));
  }
}
