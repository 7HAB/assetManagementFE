import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { Toast } from 'primeng/toast';

/** Root: the page (router-outlet) plus the two app-wide overlays, toasts and the confirm dialog. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Toast, ConfirmDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <router-outlet />
    <p-toast position="top-center" />
    <p-confirmdialog />
  `,
})
export class App {}
