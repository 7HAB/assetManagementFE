import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';

import { Role } from '../../core/auth/auth.models';
import { AuthService } from '../../core/auth/auth.service';

/**
 * Task 33: <button *appHasRole="'Admin'">Delete</button>
 * Shows the element only for those roles, and updates by itself on sign in / out (effect + signals).
 * UX only: hiding a button is not security. The API refuses the call for the wrong role anyway (403).
 */
@Directive({ selector: '[appHasRole]' })
export class HasRoleDirective {
  private readonly auth = inject(AuthService);
  private readonly template = inject(TemplateRef<unknown>);
  private readonly container = inject(ViewContainerRef);

  readonly appHasRole = input.required<Role | readonly Role[]>();

  private shown = false;

  constructor() {
    effect(() => {
      const required = this.appHasRole();
      const allowed = this.auth.hasRole(Array.isArray(required) ? required : [required as Role]);

      if (allowed && !this.shown) {
        this.container.createEmbeddedView(this.template);
        this.shown = true;
      } else if (!allowed && this.shown) {
        this.container.clear();
        this.shown = false;
      }
    });
  }
}
