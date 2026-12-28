import { getEntry } from 'astro:content';
import type { ProjectName } from './projects';
import type { Lang } from './site';

/** Texts of the home page, also used by the menu and the footer of every page. */
export async function getHomeTexts(lang: Lang) {
  const entry = await getEntry('home', lang);
  if (!entry) throw new Error(`Missing src/content/home/${lang}.json`);
  return entry.data;
}

export async function getProjectTexts(lang: Lang, name: ProjectName) {
  const entry = await getEntry('projects', `${lang}/${name}`);
  if (!entry) throw new Error(`Missing src/content/projects/${lang}/${name}.json`);
  return entry.data;
}
