import { StaticStudyLibraryService } from './staticAdapter';
import type { IStudyLibraryService } from './types';

export type { IStudyLibraryService };

/**
 * studyLibraryService singleton.
 * Defaults to the static JSON adapter.
 * Set VITE_USE_SUPABASE=true in .env to swap to the Supabase adapter (Sub-Task 6).
 */
export const studyLibraryService: IStudyLibraryService = new StaticStudyLibraryService();
