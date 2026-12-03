import type { FormDefinition } from './field';

export interface FormDraft {
  id: string;
  name: string;
  form: FormDefinition;
  createdAt: string;
  updatedAt: string;
}

export interface DraftCollection {
  version: 1;
  drafts: FormDraft[];
  activeDraftId: string | null;
}

export interface DraftStorageResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}