import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { ICON_NAMES } from './lib/icons';

const text = z.string().min(1);
const highlighted = text.refine((value) => value.split('**').length % 2 === 1, {
  message: 'Each highlight needs ** on both sides',
});
const named = z.strictObject({ name: text, text });

/** One file per language. A missing or misspelled field stops the build. */
const home = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/home' }),
  schema: z.strictObject({
    /** In the browser tab and in search results. */
    pageTitle: text,
    description: text,
    skip: text,
    menu: text,
    settings: z.strictObject({ language: text, darkTheme: text }),
    photo: text,
    /** The order here and in the files is the order in the menu. */
    nav: z.strictObject({
      projects: text,
      experience: text,
      process: text,
      about: text,
      contact: text,
    }),
    hero: z.strictObject({ heading: text, promise: text, intro: text, cta: text }),
    request: z
      .strictObject({
        motto: text,
        legend: text,
        /** Unclear phrases are in {braces}, one question for each, in the same order. */
        sentence: text,
        /** The styles in request.css show one of exactly three questions. */
        questions: z.array(text).length(3),
        end: text,
        note: text,
      })
      .refine((r) => r.sentence.match(/\{.+?\}/g)?.length === r.questions.length, {
        message: 'The sentence needs exactly one {phrase} for each question',
      }),
    result: z.strictObject({
      value: text,
      text,
      /** Before and after. The bar lengths are in sections.css. */
      bars: z.array(z.strictObject({ label: text, value: text })).length(2),
    }),
    facts: z.array(z.strictObject({ value: text, label: text })),
    expertise: z.strictObject({
      heading: text,
      groups: z.array(named.extend({ icon: z.enum(ICON_NAMES) })),
    }),
    projects: z.strictObject({
      heading: text,
      lead: text,
      view: text,
      /** Under the link to a live report. */
      reportNote: text,
      /** The same place, when the report is no longer available. */
      reportExpired: text,
      /** A project without a page, because its code is not public. */
      workspace: named.extend({ label: text }),
      /** Headings and labels of the project pages. */
      page: z.strictObject({
        report: text,
        /** Links from the report's page to its images. */
        compare: text,
        gallery: text,
        code: text,
        comparison: text,
        before: text,
        after: text,
        slider: text,
        problem: text,
        solution: text,
        action: text,
        results: text,
        tools: text,
        technical: text,
        zoom: text,
        nextProject: text,
        write: text,
      }),
    }),
    experience: z.strictObject({
      heading: text,
      cv: text,
      more: text,
      less: text,
      /** The results are always visible, the details open under them. */
      jobs: z.array(
        z.strictObject({ when: text, firm: text, role: text, results: z.array(highlighted), details: z.array(text) }),
      ),
    }),
    process: z.strictObject({ heading: text, steps: z.array(named) }),
    tools: z.strictObject({ heading: text, rows: z.array(named) }),
    about: z.strictObject({ heading: text, paragraphs: z.array(text) }),
    education: z.strictObject({
      heading: text,
      items: z.array(named.extend({ icon: z.enum(ICON_NAMES), when: text })),
      languages: named,
    }),
    references: z.strictObject({
      heading: text,
      lead: text,
      items: z.array(z.strictObject({ quote: text, author: text })),
    }),
    contact: z.strictObject({
      availability: text,
      heading: text,
      text,
      cta: text,
      /** How soon an answer comes. */
      reply: text,
      copy: text,
      copied: text,
      /** On the button, and the longer message for screen readers. */
      copyError: text,
      copyErrorHelp: text,
      /** Subject of a new e-mail. */
      subject: text,
    }),
    /** The joke is only on the home page. */
    footer: z.strictObject({ place: text, up: text, joke: text }),
  }),
});

/** One folder per language, one file per project. In every text, `code` is in backticks. */
const point = z.strictObject({ name: text, text: text.optional() });
const image = z.strictObject({ alt: text, caption: text });
const projects = defineCollection({
  loader: glob({ pattern: '*/*.json', base: './src/content/projects' }),
  schema: z.strictObject({
    /** The same name as in the CV. */
    name: text,
    title: text,
    /** In the browser tab and in search results: says what the project is, in words people search for. */
    pageTitle: text,
    summary: text,
    /** A shorter description for the home page. */
    cardText: text,
    /** Text alternative of the image on the home page. */
    cover: text,
    /** The result on the home page, always with the test conditions. */
    highlight: z.strictObject({ value: text, conditions: text }),
    /** The home page shows the first three. */
    stack: z.array(text).min(3),
    comparison: image,
    problem: z.array(text),
    solution: z.strictObject({ paragraphs: z.array(text), points: z.array(point) }),
    action: image,
    /** More images with their own headings. The files are in src/lib/projects.ts, in the same order. */
    details: z.array(image.extend({ heading: text })).default([]),
    results: image,
    tools: z.array(named),
    technical: z.array(point),
  }),
});

export const collections = { home, projects };
