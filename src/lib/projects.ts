import loaderAfter from '../assets/projects/loader-after.jpeg';
import loaderBefore from '../assets/projects/loader-before.jpeg';
import loaderCover from '../assets/projects/loader-cover.jpeg';
import loaderInAction from '../assets/projects/loader-in-action.jpeg';
import loaderResults from '../assets/projects/loader-results.png';
import parallelAfter from '../assets/projects/parallel-after.jpeg';
import parallelBefore from '../assets/projects/parallel-before.jpeg';
import parallelCover from '../assets/projects/parallel-cover.jpeg';
import parallelInAction from '../assets/projects/parallel-in-action.jpeg';
import parallelResults from '../assets/projects/parallel-results.png';
import reportAfter from '../assets/projects/report-after.png';
import reportBefore from '../assets/projects/report-before.png';
import reportBudget from '../assets/projects/report-budget.png';
import reportChecks from '../assets/projects/report-checks.png';
import reportCover from '../assets/projects/report-cover.png';
import reportInAction from '../assets/projects/report-in-action.png';
import reportQueries from '../assets/projects/report-queries.jpeg';
import reportResults from '../assets/projects/report-results.jpeg';
import reportSources from '../assets/projects/report-sources.jpeg';
import reportStructure from '../assets/projects/report-structure.jpeg';
import writingAfter from '../assets/projects/writing-after.jpeg';
import writingBefore from '../assets/projects/writing-before.jpeg';
import writingCover from '../assets/projects/writing-cover.jpeg';
import writingInAction from '../assets/projects/writing-in-action.jpeg';
import writingResults from '../assets/projects/writing-results.jpeg';
import { homePath, type Lang } from './site';

/** Images of each project, in the order of the home page. The name is also the page address and the GitHub repository. */
export const PROJECTS = {
  'power-bi-group-finance': {
    cover: reportCover,
    before: reportBefore,
    after: reportAfter,
    inAction: reportInAction,
    details: [reportSources, reportQueries, reportStructure, reportBudget, reportChecks],
    results: reportResults,
  },
  'fabric-parallel-notebooks': {
    cover: parallelCover,
    before: parallelBefore,
    after: parallelAfter,
    inAction: parallelInAction,
    details: [],
    results: parallelResults,
  },
  'fabric-file-loader': {
    cover: loaderCover,
    before: loaderBefore,
    after: loaderAfter,
    inAction: loaderInAction,
    details: [],
    results: loaderResults,
  },
  'clear-ai-writing': {
    cover: writingCover,
    before: writingBefore,
    after: writingAfter,
    inAction: writingInAction,
    details: [],
    results: writingResults,
  },
};
export type ProjectName = keyof typeof PROJECTS;
export const PROJECT_NAMES = Object.keys(PROJECTS) as ProjectName[];

/** Public Power BI reports that open without signing in. */
export const LIVE_REPORTS: Partial<Record<ProjectName, string>> = {
  'power-bi-group-finance':
    'https://app.powerbi.com/view?r=eyJrIjoiMzE5NzFkNTMtZTk5OC00ZGRjLWE2N2EtOTIwMjY4ODEwNDgxIiwidCI6ImZjMmExOTRlLTZlZGYtNDI3Ny04NzdmLTVkOGM4ZGZlZTJjMyIsImMiOjl9',
};

/** The first moment without the reports, in Polish time. Change it, and the dates in the texts, when the Fabric trial is extended. */
export const REPORT_ENDS = '2027-02-26T00:00:00+01:00';

export const projectPath = (lang: Lang, name: ProjectName) => `${homePath(lang)}projects/${name}/`;
