 /**
 * useFormEditor: React binding for editing a FormDefinition.
 *
 * - Wraps formDefinitionReducer and stamps updatedAt on real changes only.
 * - Keeps field names unique when adding a field.
 * - Keeps an undo/redo history of the definition.
 */
import { useCallback, useReducer } from 'react';
import { createField, type IdGenerator } from '../factories/createField';
import type { FieldDefinition, FieldType, FormDefinition } from '../types/field';
import { getFieldKey } from '../utils/getFieldKey';
import { formDefinitionReducer, type FormDefinitionAction } from './formDefinitionReducer';
import {
  canRedo as historyCanRedo,
  canUndo as historyCanUndo,
  createHistory,
  pushHistory,
  redo as redoHistory,
  undo as undoHistory,
  type History,
} from './history';

interface Stamped {
  action: FormDefinitionAction;
  at: string;
}

function stampedReducer(state: FormDefinition, { action, at }: Stamped): FormDefinition {
  const next = formDefinitionReducer(state, action);
  // An imported form keeps its own timestamps: skip the stamp for replaceForm.
  if (action.type === 'replaceForm') {
    return next;
  }
  return next === state ? state : { ...next, updatedAt: at };
}

type HistoryEvent =
  | { kind: 'edit'; action: FormDefinitionAction; at: string }
  | { kind: 'undo' }
  | { kind: 'redo' };

function historyReducer(
  state: History<FormDefinition>,
  event: HistoryEvent,
): History<FormDefinition> {
  if (event.kind === 'undo') {
    return undoHistory(state);
  }
  if (event.kind === 'redo') {
    return redoHistory(state);
  }
  const next = stampedReducer(state.present, { action: event.action, at: event.at });
  return pushHistory(state, next);
}

function defaultNow(): string {
  return new Date().toISOString();
}

/** If the field's key already exists in the form, add _2, _3, ... to its name. */
export function withUniqueName<T extends FieldDefinition>(field: T, form: FormDefinition): T {
  const taken = new Set(form.fields.map(getFieldKey));
  const base = getFieldKey(field);
  if (!taken.has(base)) {
    return field;
  }
  let n = 2;
  while (taken.has(base + '_' + n)) {
    n++;
  }
  return { ...field, name: base + '_' + n } as T;
}

export interface UseFormEditorOptions {
  now?: () => string;
  idGenerator?: IdGenerator;
}

export interface UseFormEditorResult {
  form: FormDefinition;
  /** Adds a new field and returns its id. */
  addField: (type: FieldType, index?: number) => string;
  removeField: (id: string) => void;
  updateField: (id: string, patch: Record<string, unknown>) => void;
  moveField: (id: string, direction: 'up' | 'down') => void;
  reorderField: (id: string, overId: string) => void;
  setTitle: (title: string) => void;
  /** Replaces the whole definition (used by import); keeps its timestamps. */
  replaceForm: (form: FormDefinition) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export function useFormEditor(
  initial: FormDefinition,
  options: UseFormEditorOptions = {},
): UseFormEditorResult {
  const now = options.now ?? defaultNow;
  const idGenerator = options.idGenerator;
  const [history, dispatch] = useReducer(
    historyReducer,
    initial,
    (start: FormDefinition) => createHistory(start),
  );
  const form = history.present;

  const send = useCallback(
    (action: FormDefinitionAction) => dispatch({ kind: 'edit', action: action, at: now() }),
    [now],
  );

  const addField = useCallback(
    (type: FieldType, index?: number) => {
      const field = withUniqueName(createField(type, undefined, idGenerator), form);
      send({ type: 'addField', field, index });
      return field.id;
    },
    [form, idGenerator, send],
  );

  const removeField = useCallback(
    (id: string) => send({ type: 'removeField', id }),
    [send],
  );

  const updateField = useCallback(
    (id: string, patch: Record<string, unknown>) => send({ type: 'updateField', id, patch }),
    [send],
  );
 const moveField = useCallback(
    (id: string, direction: 'up' | 'down') => send({ type: 'moveField', id, direction }),
    [send],
  );

  const reorderField = useCallback(
    (id: string, overId: string) => send({ type: 'reorderField', id, overId }),
    [send],
  );

  const setTitle = useCallback((title: string) => send({ type: 'setTitle', title }), [send]);

  const replaceForm = useCallback(
    (next: FormDefinition) => send({ type: 'replaceForm', form: next }),
    [send],
  );

  const undo = useCallback(() => dispatch({ kind: 'undo' }), []);
  const redo = useCallback(() => dispatch({ kind: 'redo' }), []);

  return {
    form,
    addField,
    removeField,
    updateField,
    moveField,
    reorderField,
    setTitle,
    replaceForm,
    undo,
    redo,
    canUndo: historyCanUndo(history),
    canRedo: historyCanRedo(history),
  };
}