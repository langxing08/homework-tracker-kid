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
    title: 'How to Keep Track of Your Child’s Homework (Without Nagging)',
    h1: 'How to Keep Track of Your Child’s Homework Without Becoming the Homework Police',
    description: 'Four ways parents track homework — school portal, paper planner, shared doc, dedicated tracker — compared honestly, plus the 10-minute Sunday review that keeps them all working.',
    cluster: 'tracking',
    published: '2026-09-29',
    updated: '2026-09-29',
  },
  {
    slug: 'homework-reward-chart',
    title: 'Homework Reward Chart for Kids: How to Make One That Works',
    h1: 'Homework Reward Charts That Actually Work: A Parent’s Step-by-Step Guide',
    description: 'Why most homework reward charts die by week two, how to set behaviors, points and rewards by age, and when to move from paper chart to digital tracker.',
    cluster: 'rewards',
    published: '2026-09-29',
    updated: '2026-09-29',
  },
  {
    slug: 'after-school-homework-routine',
    title: 'After-School Homework Routine: A Step-by-Step Guide for Elementary Kids',
    h1: 'The After-School Homework Routine: A Step-by-Step Playbook for Elementary Parents',
    description: 'A decompression window, snack → reset → homework → free time, and sample schedules for K\u20132, 3\u20135 and busy activity nights — with troubleshooting for meltdowns and late starts.',
    cluster: 'routine',
    published: '2026-09-29',
    updated: '2026-09-29',
  },  {
    slug: 'token-economy-for-kids',
    title: 'Token Economy for Kids: The Science Behind Points & Rewards',
    h1: 'Token Economy for Kids: What 50 Years of Research Says About Points and Rewards',
    description: 'What behavioral science actually says about token economies for kids — what works, what’s oversold, and how to run one at home for homework without bribing your child.',
    cluster: 'rewards',
    published: '2026-09-30',
    updated: '2026-09-30',
  },
  {
    slug: 'adhd-homework-guide',
    title: 'ADHD and Homework: A Parent’s Guide to Routines, Charts, and Rewards',
    h1: 'ADHD and Homework: Routines, Reward Charts, and Tools That Help',
    description: 'Why homework is harder with ADHD — executive function in plain English — plus ADHD-friendly routines, faster-feedback reward charts, and when to bring in professionals.',
    cluster: 'routine',
    published: '2026-10-01',
    updated: '2026-10-01',
  },
  {
    slug: 'how-to-motivate-child-homework',
    title: 'How to Motivate Your Child to Do Homework (Without the Nightly Battle)',
    h1: 'How to Motivate Your Kid to Do Homework — Without the Nightly Battle',
    description: 'Why bribes, lectures and supervision all backfire — and what works instead: autonomy, competence, visible progress, and a system that pays for process, not grades.',
    cluster: 'rewards',
    published: '2026-10-01',
    updated: '2026-10-01',
  },
  {
    slug: 'weekly-homework-schedule-template',
    title: 'Weekly Homework Schedule Template for Elementary Kids (Free)',
    h1: 'Weekly Homework Schedule Template for Elementary Kids — and How to Use It',
    description: 'A free weekly homework schedule template for K\u20135 kids, with filled-in examples for each grade band, plus the three rules that make any schedule stick past week one.',
    cluster: 'routine',
    published: '2026-09-30',
    updated: '2026-09-30',
  },
];

export function guideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
