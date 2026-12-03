/**
 * Draft persistence: save/load/clear the in-progress form definition
 * in a Storage-like store (normally window.localStorage).
 *
 * This module never touches localStorage directly: the storage object is
 * always passed in, which keeps it testable without jsdom.
 */
import type { FormDefinition } from '../types/field';
import { parseForm } from './serializeForm';

export const DRAFT_KEY = 'form-builder:draft:v1';

/** Only the Storage members this module needs. */
export type DraftStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Save the form as JSON. Returns false (instead of throwing) on failure. */
export function saveDraft(storage: DraftStorage, form: FormDefinition): boolean {
  try {
    storage.setItem(DRAFT_KEY, JSON.stringify(form));
    return true;
  } catch {
    return false;
  }
}

/** Load and validate the saved draft; returns null when absent or invalid. */
export function loadDraft(storage: DraftStorage): FormDefinition | null {
  let raw: string | null ;
  try {
    raw = storage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
  if (raw === null) {
    return null;
  }
  const result = parseForm(raw);
  return result.ok ? result.form : null;
}

/** Remove the saved draft, if any. */
export function clearDraft(storage: DraftStorage): void {
  try {
    storage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore: clearing is best-effort.
  }
}
