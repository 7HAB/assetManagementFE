import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Button } from 'primeng/button';

import { EmptyState } from '../../../shared/components/empty-state/empty-state';

/**
 * Any URL that matches no route (the ** route). It sits outside the shell on purpose:
 * it has to work for signed-out users too, so it can't need the auth guard.
 */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink, TranslocoPipe, Button, EmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="page">
      <app-empty-state
        icon="pi-compass"
        tone="muted"
        code="404"
        [title]="'errors.notFound.title' | transloco"
        [text]="'errors.notFound.text' | transloco"
      >
        <p-button [label]="'errors.goHome' | transloco" icon="pi pi-home" routerLink="/" />
      </app-empty-state>
    </main>
  `,
  styles: `
    .page {
      display: grid;
      place-items: center;
      min-block-size: 100dvh;
      padding: 1.5rem;
      background: var(--p-surface-50);
    }
    app-empty-state {
      inline-size: min(32rem, 100%);
    }
  `,
})
export class NotFound {}
