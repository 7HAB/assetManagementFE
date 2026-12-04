import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { PageHeader } from '../../../shared/components/page-header/page-header';

/**
 * Admin -> Users. Placeholder: the list/create/edit screens are business features.
 * It exists now so the admin route, roleGuard (canMatch) and the "Users" nav link can be tested end to end.
 */
@Component({
  selector: 'app-users',
  imports: [TranslocoPipe, EmptyState, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      [title]="'users.title' | transloco"
      [subtitle]="'users.subtitle' | transloco"
    />
    <app-empty-state
      icon="pi-users"
      tone="muted"
      [title]="'users.emptyTitle' | transloco"
      [text]="'users.emptyText' | transloco"
    />
  `,
})
export class Users {}
