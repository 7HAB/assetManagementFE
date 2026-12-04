import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Button } from 'primeng/button';

import { EmptyState } from '../../../shared/components/empty-state/empty-state';

/**
 * Where you land when you're signed in but not allowed: roleGuard said no, or the API answered 403
 * (error interceptor). Inside the shell, so the top bar is still there to go somewhere else.
 */
@Component({
  selector: 'app-not-permitted',
  imports: [RouterLink, TranslocoPipe, Button, EmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-empty-state
      icon="pi-lock"
      tone="warn"
      code="403"
      [title]="'errors.notPermitted.title' | transloco"
      [text]="'errors.notPermitted.text' | transloco"
    >
      <p-button [label]="'errors.goHome' | transloco" icon="pi pi-home" routerLink="/" />
    </app-empty-state>
  `,
})
export class NotPermitted {}
