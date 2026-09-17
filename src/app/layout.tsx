import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Homework Tracker for Parents | Plan Schoolwork and Track Progress',
  description: 'Organize weekly schoolwork, track progress, and connect completed tasks with parent-set rewards. Homework Tracker helps families keep homework clear across phones, computers, and iPad.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
