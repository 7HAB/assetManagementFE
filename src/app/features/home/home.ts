import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Button } from 'primeng/button';

import { AuthService } from '../../core/auth/auth.service';
import { HasRoleDirective } from '../../shared/directives/has-role.directive';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { PageHeader } from '../../shared/components/page-header/page-header';

/**
 * The dashboard. For now just a welcome + an empty state: the real cards (assets, requests...)
 * come with the business features. Its job today is to prove sign-in -> shell -> page works.
 */
@Component({
  selector: 'app-home',
  imports: [RouterLink, TranslocoPipe, Button, HasRoleDirective, EmptyState, PageHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      [title]="'home.welcome' | transloco: { name: auth.user()?.username }"
      [subtitle]="'home.subtitle' | transloco"
    />

    <app-empty-state
      icon="pi-chart-bar"
      [title]="'home.emptyTitle' | transloco"
      [text]="'home.emptyText' | transloco"
    >
      <p-button
        *appHasRole="'Admin'"
        [label]="'nav.users' | transloco"
        icon="pi pi-users"
        severity="secondary"
        [outlined]="true"
        routerLink="/admin/users"
      />
    </app-empty-state>
  `,
})
export class Home {
  protected readonly auth = inject(AuthService);
}
