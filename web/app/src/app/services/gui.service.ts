import { computed, Injectable, signal } from '@angular/core';
import { defer, finalize, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class GuiService {

  private readonly pending = signal(0);
  readonly loading = computed(() => this.pending() > 0);

  // Share one overlay so concurrent requests cannot leave the page aria-hidden.
  wrapLoading<T>(source: Observable<T>): Observable<T> {
    return defer(() => {
      this.pending.update(count => count + 1);
      return source.pipe(finalize(() => this.pending.update(count => count - 1)));
    });
  }
}
