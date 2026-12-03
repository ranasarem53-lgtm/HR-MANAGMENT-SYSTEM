import { create } from 'zustand';

import type {
  FormDefinition,
} from '../types/field';

import type {
  DraftCollection,
} from '../types/draftTypes';

import {
  loadDraftCollection,
} from '../utils/drafStorage';

import {
  addDraft,
  createDraft,
  deleteDraft,
  renameDraft,
  selectDraft,
  updateDraftForm,
} from '../utils/draftUtils';

import {
  DEFAULT_BASE_SETTINGS,
} from '../layout/formGrid';

function createInitialForm(): FormDefinition {
  return {
    id: crypto.randomUUID(),
    title: 'My New Form',
    fields: [],
    gridLayout: {
      base: DEFAULT_BASE_SETTINGS,
    },
  };
}

type SaveStatus = 'saved' | 'saving' | 'error';

interface FormBuilderStore {
  collection: DraftCollection;

  selectedFieldId: string | null;
  preview: boolean;

  pickerOpen: boolean;
  pickerError: string | null;

  saveStatus: SaveStatus;

  setCollection: (
    updater:
      | DraftCollection
      | ((current: DraftCollection) => DraftCollection),
  ) => void;

  updateActiveForm: (
    updater: (current: FormDefinition) => FormDefinition,
  ) => void;

  createNewDraft: () => void;
  selectExistingDraft: (id: string) => void;
  renameExistingDraft: (id: string, name: string) => void;
  deleteExistingDraft: (id: string) => void;

  setSelectedFieldId: (id: string | null) => void;
  setPreview: (value: boolean) => void;

  setPickerOpen: (value: boolean) => void;
  setPickerError: (error: string | null) => void;

  setSaveStatus: (status: SaveStatus) => void;
}

export const useFormBuilderStore =
  create<FormBuilderStore>((set) => ({
    collection: loadDraftCollection(createInitialForm),

    selectedFieldId: null,
    preview: false,

    pickerOpen: false,
    pickerError: null,

    saveStatus: 'saved',

    setCollection: (updater) =>
      set((state) => ({
        collection:
          typeof updater === 'function'
            ? updater(state.collection)
            : updater,
      })),

    updateActiveForm: (updater) =>
      set((state) => {
        const draft = state.collection.drafts.find(
          (item) =>
            item.id === state.collection.activeDraftId,
        );

        if (!draft) {
          return {};
        }

        return {
          collection: updateDraftForm(
            state.collection,
            draft.id,
            updater(draft.form),
          ),
        };
      }),

    createNewDraft: () =>
      set((state) => ({
        collection: addDraft(
          state.collection,
          createDraft(createInitialForm(), 'New Form'),
        ),
        selectedFieldId: null,
        preview: false,
      })),

    selectExistingDraft: (id) =>
      set((state) => ({
        collection: selectDraft(state.collection, id),
        selectedFieldId: null,
        preview: false,
      })),

    renameExistingDraft: (id, name) =>
      set((state) => ({
        collection: renameDraft(
          state.collection,
          id,
          name,
        ),
      })),

    deleteExistingDraft: (id) =>
      set((state) => {
        const next = deleteDraft(state.collection, id);

        const collection =
          next.drafts.length > 0
            ? next
            : addDraft(
                next,
                createDraft(createInitialForm(), 'New Form'),
              );

        return {
          collection,
          selectedFieldId: null,
          preview: false,
        };
      }),

    setSelectedFieldId: (id) =>
      set({ selectedFieldId: id }),

    setPreview: (value) =>
      set({ preview: value }),

    setPickerOpen: (value) =>
      set({ pickerOpen: value }),

    setPickerError: (error) =>
      set({ pickerError: error }),

    setSaveStatus: (status) =>
      set({ saveStatus: status }),
  }));