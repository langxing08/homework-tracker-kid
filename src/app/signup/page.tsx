import AuthPlaceholder from '../auth-placeholder';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Start Your Free Trial — Homework Tracker',
  description: 'Create a Homework Tracker parent workspace with Google. 7-day free trial — plan schoolwork, track progress, and reward completed homework.',
  alternates: { canonical: '/signup' },
};

export default function Signup() { return <AuthPlaceholder mode="signup" />; }
