import { FormControl, FormGroup, Validators } from '@angular/forms';

import { ApiError } from '../../core/api/api-error';
import { applyServerErrors } from './server-errors';

function apiError(errors: Record<string, string[]>): ApiError {
  return { status: 400, code: 'validation_failed', title: 'Bad request', errors };
}

describe('applyServerErrors', () => {
  function makeForm() {
    return new FormGroup({
      email: new FormControl('a@b.c', { nonNullable: true }),
      address: new FormGroup({ line1: new FormControl('x', { nonNullable: true }) }),
    });
  }

  it('puts each message on the control with the same name, nested ones too', () => {
    const form = makeForm();

    const unmatched = applyServerErrors(
      form,
      apiError({ email: ['Email is taken.'], 'address.line1': ['Too long.'] }),
    );

    expect(form.controls.email.errors).toEqual({ server: 'Email is taken.' });
    expect(form.get('address.line1')?.errors).toEqual({ server: 'Too long.' });
    expect(form.controls.email.touched).toBe(true); // so <app-field-error> shows it right away
    expect(unmatched).toEqual([]);
  });

  it('returns messages that match no field, for a banner', () => {
    const form = makeForm();

    const unmatched = applyServerErrors(
      form,
      apiError({ token: ['Link expired.'], '': ['General.'] }),
    );

    expect(unmatched).toEqual(['Link expired.', 'General.']);
  });

  it('keeps the control’s own errors next to the server one', () => {
    const form = new FormGroup({ name: new FormControl('', Validators.required) });
    form.controls.name.updateValueAndValidity();

    applyServerErrors(form, apiError({ name: ['Bad name.'] }));

    expect(form.controls.name.errors).toEqual({ required: true, server: 'Bad name.' });
  });

  it('clears the server error once the user edits the field', () => {
    const form = makeForm();
    applyServerErrors(form, apiError({ email: ['Email is taken.'] }));

    form.controls.email.setValue('new@b.c');

    expect(form.controls.email.errors).toBeNull();
  });
});
