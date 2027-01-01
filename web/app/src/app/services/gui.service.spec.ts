import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

import { GuiService } from './gui.service';

describe('GuiService', () => {
  let service: GuiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GuiService);
  });

  it('keeps the loading indicator open until all concurrent requests finish', () => {
    const first = new Subject<void>();
    const second = new Subject<void>();
    service.wrapLoading(first).subscribe();
    const subscription = service.wrapLoading(second).subscribe();
    first.complete();
    expect(service.loading()).toBe(true);
    subscription.unsubscribe();
    expect(service.loading()).toBe(false);
  });
});
