import type { Metadata } from 'next';

export type Guide = {
  slug: string;
  title: string; // page <title>, ~60 chars
  h1: string;
  description: string; // meta description ~155 chars
  cluster: 'tracking' | 'rewards' | 'routine' | 'commercial';
  published: string; // ISO date
  updated: string; // ISO date
};

/**
 * Registry of published guides. Add an entry here AND create
 * src/app/guides/[slug]/page.tsx content when publishing a new guide.
 * sitemap.ts and the /guides index read from this registry.
 */
export const GUIDES: Guide[] = [
  {
    slug: 'track-child-homework',
    title: 'How to Keep Track of Your Child\u2019s Homework (Without Nagging)',
    h1: 'How to Keep Track of Your Child\u2019s Homework Without Becoming the Homework Police',
    description: 'Four ways parents track homework \u2014 school portal, paper planner, shared doc, dedicated tracker \u2014 compared honestly, plus the 10-minute Sunday review that keeps them all working.',
    cluster: 'tracking',
    published: '2026-09-29',
    updated: '2026-09-29',
  },
  {
    slug: 'homework-reward-chart',
    title: 'Homework Reward Chart for Kids: How to Make One That Works',
    h1: 'Homework Reward Charts That Actually Work: A Parent\u2019s Step-by-Step Guide',
    description: 'Why most homework reward charts die by week two, how to set behaviors, points and rewards by age, and when to move from paper chart to digital tracker.',
    cluster: 'rewards',
    published: '2026-09-29',
    updated: '2026-09-29',
  },
  {
    slug: 'after-school-homework-routine',
    title: 'After-School Homework Routine: A Step-by-Step Guide for Elementary Kids',
    h1: 'The After-School Homework Routine: A Step-by-Step Playbook for Elementary Parents',
    description: 'A decompression window, snack \u2192 reset \u2192 homework \u2192 free time, and sample schedules for K\u20132, 3\u20135 and busy activity nights \u2014 with troubleshooting for meltdowns and late starts.',
    cluster: 'routine',
    published: '2026-09-29',
    updated: '2026-09-29',
  },
];

export function guideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
