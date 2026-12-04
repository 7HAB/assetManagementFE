import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { Button } from 'primeng/button';

import { LanguageService } from '../../../core/i18n/language.service';

/** Frame for the signed-out pages: brand, language switch, and a centred card for the form. */
@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, TranslocoPipe, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="auth">
      <header class="auth__top">
        <div class="brand">
          <span class="brand__mark" aria-hidden="true"><i class="pi pi-box"></i></span>
          <span>{{ 'app.name' | transloco }}</span>
        </div>
        <p-button
          [label]="'shell.switchLanguage' | transloco"
          icon="pi pi-globe"
          severity="secondary"
          [text]="true"
          size="small"
          (onClick)="language.toggle()"
        />
      </header>

      <main class="auth__main">
        <section class="auth__card">
          <router-outlet />
        </section>
      </main>

      <footer class="auth__footer">{{ 'auth.footer' | transloco }}</footer>
    </div>
  `,
  styles: `
    .auth {
      display: flex;
      flex-direction: column;
      min-block-size: 100dvh;
      background:
        radial-gradient(60rem 30rem at 85% -10%, var(--p-primary-100), transparent 60%),
        radial-gradient(40rem 25rem at -10% 110%, var(--p-primary-50), transparent 60%),
        var(--p-surface-50);
    }
    .auth__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.25rem 2rem;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      font-weight: 600;
      color: var(--p-surface-900);
    }
    .brand__mark {
      display: grid;
      place-items: center;
      inline-size: 2rem;
      block-size: 2rem;
      border-radius: 0.5rem;
      background: linear-gradient(135deg, var(--p-primary-500), var(--p-primary-700));
      color: var(--p-primary-contrast-color);
    }
    .auth__main {
      flex: 1;
      display: grid;
      place-items: center;
      padding: 1rem;
    }
    .auth__card {
      inline-size: min(26rem, 100%);
      padding: 2.25rem 2rem;
      border: 1px solid var(--p-surface-200);
      border-radius: 1rem;
      background: var(--p-surface-0);
      box-shadow: 0 10px 40px -12px rgb(15 23 42 / 0.15);
    }
    .auth__footer {
      padding: 1.5rem;
      text-align: center;
      font-size: 0.8125rem;
      color: var(--p-surface-500);
    }
  `,
})
export class AuthLayout {
  protected readonly language = inject(LanguageService);
}
