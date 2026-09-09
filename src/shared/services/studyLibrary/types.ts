import type { Branch, Semester, University } from '../../types/studyLibrary';

/**
 * IStudyLibraryService
 *
 * The single abstraction over all study-library data sources.
 * Swapping StaticAdapter to SupabaseAdapter requires zero UI changes.
 */
export interface IStudyLibraryService {
  getUniversities(): Promise<University[]>;
  getSemesters(universityId: string, schemeId: string): Promise<Semester[]>;
  getBranch(
    universityId: string,
    schemeId: string,
    semesterId: string,
    branchId: string
  ): Promise<Branch | null>;
}
