import type { FormDefinition } from '../types/field';
import type {
  DraftCollection,
  FormDraft,
} from '../types/draftTypes';

export function createDraft(
  form: FormDefinition,
  name?: string,
): FormDraft {
  const now = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    name: name?.trim() ||  form.title ||  'New Form',
    form,
    createdAt: now,
    updatedAt: now,
  };
}

export function addDraft(
  collection: DraftCollection,
  draft: FormDraft,
): DraftCollection {
  return {
    ...collection,
    drafts: [...collection.drafts, draft],
    activeDraftId: draft.id,
  };
}

export function updateDraftForm(
  collection: DraftCollection,
  draftId: string,
  form: FormDefinition,
): DraftCollection {
  return {
    ...collection,
    drafts: collection.drafts.map((draft) =>
      draft.id === draftId
        ? {
            ...draft,
            form,
            updatedAt: new Date().toISOString(),
          }
        : draft,
    ),
  };
}

export function renameDraft(
  collection: DraftCollection,
  draftId: string,
  name: string,
): DraftCollection {
  const cleanName = name.trim();

  if (!cleanName) {
    return collection;
  }

  return {
    ...collection,
    drafts: collection.drafts.map((draft) =>
      draft.id === draftId
        ? {
            ...draft,
            name: cleanName,
            updatedAt: new Date().toISOString(),
          }
        : draft,
    ),
  };
}

export function selectDraft(
  collection: DraftCollection,
  draftId: string,
): DraftCollection {
  const exists = collection.drafts.some(
    (draft) => draft.id === draftId,
  );

  if (!exists) {
    return collection;
  }

  return {
    ...collection,
    activeDraftId: draftId,
  };
}

export function deleteDraft(
  collection: DraftCollection,
  draftId: string,
): DraftCollection {
  const drafts = collection.drafts.filter(
    (draft) => draft.id !== draftId,
  );

  const activeStillExists = drafts.some(
    (draft) => draft.id === collection.activeDraftId,
  );

  return {
    ...collection,
    drafts,
    activeDraftId: activeStillExists
      ? collection.activeDraftId
      : drafts[0]?.id ?? null,
  };
}