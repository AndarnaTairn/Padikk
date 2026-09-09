import type { IStudyLibraryService } from './types';
import type {
  University,
  Semester,
  Branch,
  LibrarySubject,
  ElectiveGroup,
} from '../../types/studyLibrary';

// ─── Static JSON imports ───────────────────────────────────────────────────────
import universityJson from '../../../data/ktu/university.json';
import schemeJson from '../../../data/ktu/2019-scheme/scheme.json';
import branchJson from '../../../data/ktu/2019-scheme/cse/s7/branch.json';

// Core subjects
import compilerDesign from '../../../data/ktu/2019-scheme/cse/s7/subjects/compiler-design.json';
import computerNetworks from '../../../data/ktu/2019-scheme/cse/s7/subjects/computer-networks.json';
import distributedComputing from '../../../data/ktu/2019-scheme/cse/s7/subjects/distributed-computing.json';
import industrialEconomics from '../../../data/ktu/2019-scheme/cse/s7/subjects/industrial-economics.json';

// Elective Group 1 options
import machineLearning from '../../../data/ktu/2019-scheme/cse/s7/subjects/elective1-machine-learning.json';
import softComputing from '../../../data/ktu/2019-scheme/cse/s7/subjects/elective1-soft-computing.json';
import patternRecognition from '../../../data/ktu/2019-scheme/cse/s7/subjects/elective1-pattern-recognition.json';

// Elective Group 2 options
import computerVision from '../../../data/ktu/2019-scheme/cse/s7/subjects/elective2-computer-vision.json';
import nlp from '../../../data/ktu/2019-scheme/cse/s7/subjects/elective2-nlp.json';
import dataAnalytics from '../../../data/ktu/2019-scheme/cse/s7/subjects/elective2-data-analytics.json';

// ─── Subject file registry ─────────────────────────────────────────────────────
// Maps filename → imported subject data. Add new subjects here when expanding.
const subjectRegistry: Record<string, LibrarySubject> = {
  'compiler-design.json': compilerDesign as LibrarySubject,
  'computer-networks.json': computerNetworks as LibrarySubject,
  'distributed-computing.json': distributedComputing as LibrarySubject,
  'industrial-economics.json': industrialEconomics as LibrarySubject,
  'elective1-machine-learning.json': machineLearning as LibrarySubject,
  'elective1-soft-computing.json': softComputing as LibrarySubject,
  'elective1-pattern-recognition.json': patternRecognition as LibrarySubject,
  'elective2-computer-vision.json': computerVision as LibrarySubject,
  'elective2-nlp.json': nlp as LibrarySubject,
  'elective2-data-analytics.json': dataAnalytics as LibrarySubject,
};

function resolveSubjects(files: string[]): LibrarySubject[] {
  return files.map(f => {
    const subject = subjectRegistry[f];
    if (!subject) throw new Error(`[StudyLibrary] Subject file not registered: ${f}`);
    return subject;
  });
}

function buildBranch(): Branch {
  const b = branchJson;
  const core = resolveSubjects(b.coreSubjectFiles);
  const labs = resolveSubjects(b.labSubjectFiles);
  const electiveGroups: ElectiveGroup[] = b.electiveGroups.map(g => ({
    id: g.id,
    label: g.label,
    options: resolveSubjects(g.optionFiles),
  }));

  return {
    id: b.id,
    name: b.name,
    shortName: b.shortName,
    core,
    labs,
    electiveGroups,
  };
}

// ─── Semester stubs (no subject detail) ───────────────────────────────────────
function buildSemesters(): Semester[] {
  return (schemeJson.semesters as Array<{
    id: string; number: number; label: string; hasData: boolean;
    branches?: Array<{ id: string; name: string; shortName: string }>;
  }>).map(s => ({
    id: s.id,
    number: s.number,
    label: s.label,
    branches: (s.branches ?? []).map(b => ({
      id: b.id,
      name: b.name,
      shortName: b.shortName,
      core: [],
      labs: [],
      electiveGroups: [],
    })),
  }));
}

// ─── Adapter implementation ────────────────────────────────────────────────────
export class StaticStudyLibraryService implements IStudyLibraryService {
  async getUniversities(): Promise<University[]> {
    return [
      {
        id: universityJson.id,
        name: universityJson.name,
        fullName: universityJson.fullName,
        schemes: universityJson.schemes.map(s => ({
          id: s.id,
          name: s.name,
          semesters: [],
        })),
      },
    ];
  }

  async getSemesters(universityId: string, schemeId: string): Promise<Semester[]> {
    if (universityId === 'ktu' && schemeId === 'ktu-2019') {
      return buildSemesters();
    }
    return [];
  }

  async getBranch(
    universityId: string,
    schemeId: string,
    semesterId: string,
    branchId: string
  ): Promise<Branch | null> {
    if (
      universityId === 'ktu' &&
      schemeId === 'ktu-2019' &&
      semesterId === 'ktu-2019-s7' &&
      branchId === 'ktu-2019-s7-cse'
    ) {
      return buildBranch();
    }
    return null;
  }
}
