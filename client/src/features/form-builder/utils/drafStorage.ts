import type { FormDefinition } from '../types/field';
import type {
  DraftCollection,
  FormDraft,
} from '../types/draftTypes';

export const DRAFTS_STORAGE_KEY = 'form-builder-drafts-v1';
const LEGACY_STORAGE_KEY = 'form-builder-draft';

function isFormDefinition(value: unknown): value is FormDefinition {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const form = value as Record<string, unknown>;

  return (
    typeof form.id === 'string' &&
    typeof form.title === 'string' &&
    Array.isArray(form.fields) &&
    typeof form.gridLayout === 'object' &&
    form.gridLayout !== null
  );
}

function isDraftCollection(value: unknown): value is DraftCollection {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const collection = value as Record<string, unknown>;

  if (
    collection.version !== 1 ||
    !Array.isArray(collection.drafts)
  ) {
    return false;
  }

  const validDrafts = collection.drafts.every((item) => {
    if (!item || typeof item !== 'object') {
      return false;
    }

    const draft = item as Record<string, unknown>;

    return (
      typeof draft.id === 'string' &&
      typeof draft.name === 'string' &&
      typeof draft.createdAt === 'string' &&
      typeof draft.updatedAt === 'string' &&
      isFormDefinition(draft.form)
    );
  });

  return (
    validDrafts &&
    (
      collection.activeDraftId === null ||
      typeof collection.activeDraftId === 'string'
    )
  );
}

function createLegacyDraft(form: FormDefinition): FormDraft {
  const now = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    name: form.title || 'My Form',
    form,
    createdAt: now,
    updatedAt: now,
  };
}

export function loadDraftCollection(
  createInitialForm: () => FormDefinition,
): DraftCollection {
  try {
    const stored = localStorage.getItem(DRAFTS_STORAGE_KEY);

    if (stored) {
      const parsed: unknown = JSON.parse(stored);

      if (isDraftCollection(parsed) && parsed.drafts.length > 0) {
        const activeExists = parsed.drafts.some(
          (draft) => draft.id === parsed.activeDraftId,
        );

        return {
          ...parsed,
          activeDraftId: activeExists
            ? parsed.activeDraftId
            : parsed.drafts[0].id,
        };
      }
    }

    // Migrate the previous single-draft storage.
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);

    if (legacy) {
      const parsed: unknown = JSON.parse(legacy);

      if (isFormDefinition(parsed)) {
        const draft = createLegacyDraft(parsed);

        return {
          version: 1,
          drafts: [draft],
          activeDraftId: draft.id,
        };
      }
    }
  } catch (error) {
    console.error('Failed to load drafts:', error);
  }

  const form = createInitialForm();
  const draft = createLegacyDraft(form);

  return {
    version: 1,
    drafts: [draft],
    activeDraftId: draft.id,
  };
}

export function saveDraftCollection(
  collection: DraftCollection,
): boolean {
  try {
    localStorage.setItem(
      DRAFTS_STORAGE_KEY,
      JSON.stringify(collection),
    );

    return true;
  } catch (error) {
    console.error('Failed to save drafts:', error);
    return false;
  }
}