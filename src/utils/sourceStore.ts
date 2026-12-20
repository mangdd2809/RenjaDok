import {
  GapAnalysisResult,
  StoredSourceFileMeta,
} from '../types/renja';
import { ParsedSourceFile } from './parseSourceFile';

const DB_NAME = 'renjadok_sources_db_v1';
const DB_VERSION = 1;
const FILES_STORE = 'source_files';
const DRAFTS_STORE = 'generator_drafts';

export const GENERATOR_DRAFT_KEY = '__generator_draft__';

export interface GeneratorDraftState {
  notes: string;
  gapAnalysis: GapAnalysisResult | null;
  answers: Record<string, string>;
  attachedByQuestion: Record<string, string[]>;
  includeInfographics: boolean;
  updatedAt: string;
}

// In-memory fallback when IndexedDB is unavailable
const memoryFiles = new Map<string, ParsedSourceFile[]>();
const memoryDrafts = new Map<string, GeneratorDraftState>();

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(FILES_STORE)) {
          db.createObjectStore(FILES_STORE);
        }
        if (!db.objectStoreNames.contains(DRAFTS_STORE)) {
          db.createObjectStore(DRAFTS_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export function toSourceFileMeta(file: ParsedSourceFile): StoredSourceFileMeta {
  return {
    id: file.id,
    slot: file.slot,
    name: file.name,
    sizeBytes: file.sizeBytes,
    mimeType: file.mimeType,
    kind: file.kind,
    summary: file.summary,
    uploadedAt: new Date().toISOString(),
  };
}

export async function saveSourceFiles(
  scopeKey: string,
  files: ParsedSourceFile[]
): Promise<void> {
  memoryFiles.set(scopeKey, files);
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(FILES_STORE, 'readwrite');
      tx.objectStore(FILES_STORE).put(files, scopeKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function loadSourceFiles(scopeKey: string): Promise<ParsedSourceFile[]> {
  const db = await openDb();
  if (!db) {
    return memoryFiles.get(scopeKey) || [];
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(FILES_STORE, 'readonly');
      const req = tx.objectStore(FILES_STORE).get(scopeKey);
      req.onsuccess = () => {
        const res = req.result;
        if (Array.isArray(res)) {
          memoryFiles.set(scopeKey, res);
          resolve(res);
        } else {
          resolve(memoryFiles.get(scopeKey) || []);
        }
      };
      req.onerror = () => resolve(memoryFiles.get(scopeKey) || []);
    } catch {
      resolve(memoryFiles.get(scopeKey) || []);
    }
  });
}

export async function copySourceFiles(
  fromScopeKey: string,
  toScopeKey: string
): Promise<ParsedSourceFile[]> {
  const existing = await loadSourceFiles(fromScopeKey);
  await saveSourceFiles(toScopeKey, existing);
  return existing;
}

export async function deleteAllSourceFilesForScope(scopeKey: string): Promise<void> {
  memoryFiles.delete(scopeKey);
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(FILES_STORE, 'readwrite');
      tx.objectStore(FILES_STORE).delete(scopeKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function saveGeneratorDraft(draft: GeneratorDraftState): Promise<void> {
  memoryDrafts.set(GENERATOR_DRAFT_KEY, draft);
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(DRAFTS_STORE, 'readwrite');
      tx.objectStore(DRAFTS_STORE).put(draft, GENERATOR_DRAFT_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function loadGeneratorDraft(): Promise<GeneratorDraftState | null> {
  const db = await openDb();
  if (!db) return memoryDrafts.get(GENERATOR_DRAFT_KEY) || null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(DRAFTS_STORE, 'readonly');
      const req = tx.objectStore(DRAFTS_STORE).get(GENERATOR_DRAFT_KEY);
      req.onsuccess = () => {
        const res = req.result as GeneratorDraftState | undefined;
        if (res) {
          memoryDrafts.set(GENERATOR_DRAFT_KEY, res);
          resolve(res);
        } else {
          resolve(memoryDrafts.get(GENERATOR_DRAFT_KEY) || null);
        }
      };
      req.onerror = () => resolve(memoryDrafts.get(GENERATOR_DRAFT_KEY) || null);
    } catch {
      resolve(memoryDrafts.get(GENERATOR_DRAFT_KEY) || null);
    }
  });
}

export async function clearGeneratorDraft(): Promise<void> {
  memoryDrafts.delete(GENERATOR_DRAFT_KEY);
  memoryFiles.delete(GENERATOR_DRAFT_KEY);
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction([DRAFTS_STORE, FILES_STORE], 'readwrite');
      tx.objectStore(DRAFTS_STORE).delete(GENERATOR_DRAFT_KEY);
      tx.objectStore(FILES_STORE).delete(GENERATOR_DRAFT_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
