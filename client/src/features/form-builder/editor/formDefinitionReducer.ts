/**
 * Pure reducer for editing a FormDefinition. No React, no clock.
 *
 * Invariants:
 *  - Never mutates the previous state.
 *  - A no-op action returns the SAME state object (cheap change detection).
 *  - Field ids are unique; id and type of an existing field never change.
 */
import type { FieldDefinition, FormDefinition } from '../types/field';

export type FormDefinitionAction =
  | { type: 'addField'; field: FieldDefinition; index?: number }
  | { type: 'removeField'; id: string }
  | { type: 'updateField'; id: string; patch: Record<string, unknown> }
  | { type: 'moveField'; id: string; direction: 'up' | 'down' }
  | { type: 'reorderField'; id: string; overId: string }
  | { type: 'setTitle'; title: string }
  | { type: 'replaceForm'; form: FormDefinition };

function withFields(form: FormDefinition, fields: FieldDefinition[]): FormDefinition {
  return { ...form, fields };
}

export function formDefinitionReducer(
  state: FormDefinition,
  action: FormDefinitionAction,
): FormDefinition {
  switch (action.type) {
    case 'addField': {
      if (state.fields.some((f) => f.id === action.field.id)) {
        return state;
      }
      const fields = [...state.fields];
      const index =
        action.index === undefined
          ? fields.length
          : Math.max(0, Math.min(action.index, fields.length));
      fields.splice(index, 0, action.field);
      return withFields(state, fields);
    }

    case 'removeField': {
      if (!state.fields.some((f) => f.id === action.id)) {
        return state;
      }
      return withFields(
        state,
        state.fields.filter((f) => f.id !== action.id),
      );
    }

    case 'updateField': {
      const current = state.fields.find((f) => f.id === action.id);
      if (!current) {
        return state;
      }
      // Type-specific props are checked later by validating the definition;
      // id and type are always restored from the current field.
      const updated = {
        ...current,
        ...action.patch,
        id: current.id,
        type: current.type,
      } as unknown as FieldDefinition;
      return withFields(
        state,
        state.fields.map((f) => (f.id === action.id ? updated : f)),
      );
    }

    case 'moveField': {
      const from = state.fields.findIndex((f) => f.id === action.id);
      if (from === -1) {
        return state;
      }
      const to = action.direction === 'up' ? from - 1 : from + 1;
      if (to < 0 || to >= state.fields.length) {
        return state;
      }
      const fields = [...state.fields];
      const [moved] = fields.splice(from, 1);
      fields.splice(to, 0, moved);
      return withFields(state, fields);
    }

    case 'reorderField': {
      const from = state.fields.findIndex((f) => f.id === action.id);
      const to = state.fields.findIndex((f) => f.id === action.overId);
      if (from === -1 || to === -1 || from === to) {
        return state;
      }
      const fields = [...state.fields];
      const [moved] = fields.splice(from, 1);
      if (moved === undefined) {
        return state;
      }
      fields.splice(to, 0, moved);
      return withFields(state, fields);
    }

    case 'setTitle': {
      if (state.title === action.title) {
        return state;
      }
      return { ...state, title: action.title };
    }

    case 'replaceForm': {
      if (state === action.form) {
        return state;
      }
      return action.form;
    }
  }
}