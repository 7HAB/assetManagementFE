import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { MenuItem } from 'primeng/api';
import { Avatar } from 'primeng/avatar';
import { Button } from 'primeng/button';
import { Menu } from 'primeng/menu';
import { ProgressBar } from 'primeng/progressbar';
import { Tag } from 'primeng/tag';

import { AuthService } from '../../core/auth/auth.service';
import { LoadingService } from '../../core/http/loading.service';
import { LanguageService } from '../../core/i18n/language.service';
import { HasRoleDirective } from '../../shared/directives/has-role.directive';

/**
 * Task 29: the frame around every signed-in page. Top bar (brand, navigation, language, user menu),
 * a thin loading bar while API calls run, and the page in the middle.
 */
@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    TranslocoPipe,
    Avatar,
    Button,
    Menu,
    ProgressBar,
    Tag,
    HasRoleDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  protected readonly auth = inject(AuthService);
  protected readonly language = inject(LanguageService);
  protected readonly loading = inject(LoadingService);
  private readonly transloco = inject(TranslocoService);

  protected readonly initials = computed(() =>
    (this.auth.user()?.username ?? '?').slice(0, 2).toUpperCase(),
  );

  // selectTranslate emits again whenever the language changes (and waits for the file to load),
  // so the menu label is always in the current language.
  private readonly signOutLabel = toSignal(this.transloco.selectTranslate('shell.signOut'), {
    initialValue: '',
  });

  protected readonly userMenu = computed<MenuItem[]>(() => [
    {
      label: this.signOutLabel(),
      icon: 'pi pi-sign-out',
      command: () => this.auth.logout().subscribe(),
    },
  ]);
}
