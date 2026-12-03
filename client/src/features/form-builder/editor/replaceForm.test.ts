import { describe, expect, it } from 'vitest';
import { sampleForm } from '../fixtures/sampleForm';
import { createField } from '../factories/createField';
import { formDefinitionReducer } from './formDefinitionReducer';

describe('replaceForm action', () => {
  it('replaces the whole form with the given one', () => {
    const other = {
      ...sampleForm,
      id: 'form-other',
      title: 'Other',
      fields: [createField('text', { label: 'Only' }, () => 'only-1')],
    };
    const next = formDefinitionReducer(sampleForm, { type: 'replaceForm', form: other });
    expect(next).toBe(other);
  });

  it('returns the same state when form is the same object', () => {
    expect(formDefinitionReducer(sampleForm, { type: 'replaceForm', form: sampleForm })).toBe(
      sampleForm,
    );
  });

  it('never mutates the previous state', () => {
    const snapshot = JSON.stringify(sampleForm);
    const other = { ...sampleForm, title: 'Changed' };
    formDefinitionReducer(sampleForm, { type: 'replaceForm', form: other });
    expect(JSON.stringify(sampleForm)).toBe(snapshot);
  });
});
