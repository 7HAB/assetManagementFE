import { AbstractControl, FormGroup } from '@angular/forms';

import { ApiError } from '../../core/api/api-error';

/**
 * Task 35: puts the API's 400 field errors onto the matching form controls.
 * The API sends { errors: { "email": ["..."], "address.line1": ["..."] } } with camelCase keys,
 * the same names as our form controls, so "address.line1" finds form.get('address.line1').
 *
 * Each control gets { server: "message" }; <app-field-error> shows it under the field.
 * The error disappears as soon as the user edits the field (Angular re-validates on change).
 *
 * Returns the messages that don't belong to any field (e.g. "" key), for a banner above the form.
 */
export function applyServerErrors(form: FormGroup, error: ApiError): string[] {
  const unmatched: string[] = [];

  for (const [key, messages] of Object.entries(error.errors)) {
    const control: AbstractControl | null = key ? form.get(key) : null;
    if (control && messages.length > 0) {
      control.setErrors({ ...control.errors, server: messages[0] });
      control.markAsTouched();
    } else {
      unmatched.push(...messages);
    }
  }

  return unmatched;
}
