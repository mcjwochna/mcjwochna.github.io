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
import { homePath, type Lang } from './site';

/** Images of each project, in the order of the home page. The name is also the page address and the GitHub repository. */
export const PROJECTS = {
  'fabric-parallel-notebooks': {
    cover: parallelCover,
    before: parallelBefore,
    after: parallelAfter,
    inAction: parallelInAction,
    results: parallelResults,
  },
  'fabric-file-loader': {
    cover: loaderCover,
    before: loaderBefore,
    after: loaderAfter,
    inAction: loaderInAction,
    results: loaderResults,
  },
};
export type ProjectName = keyof typeof PROJECTS;
export const PROJECT_NAMES = Object.keys(PROJECTS) as ProjectName[];

export const projectPath = (lang: Lang, name: ProjectName) => `${homePath(lang)}projects/${name}/`;
