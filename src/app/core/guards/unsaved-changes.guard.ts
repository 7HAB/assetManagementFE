import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { ConfirmationService } from 'primeng/api';

/** A page with a form implements this so the guard can ask "leave without saving?". */
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

/**
 * Task 32: canDeactivate for forms. If the form was changed and not saved, ask before leaving.
 * Uses PrimeNG's confirm dialog (not window.confirm) so it looks like the rest of the app and is translated.
 */
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) => {
  if (!component.hasUnsavedChanges()) {
    return true;
  }

  const confirmation = inject(ConfirmationService);
  const t = inject(TranslocoService);

  return new Promise<boolean>((resolve) =>
    confirmation.confirm({
      header: t.translate('unsaved.title'),
      message: t.translate('unsaved.message'),
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: t.translate('unsaved.leave'),
      rejectLabel: t.translate('unsaved.stay'),
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => resolve(true),
      reject: () => resolve(false),
    }),
  );
};
