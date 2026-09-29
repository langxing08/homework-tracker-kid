import AuthPlaceholder from '../auth-placeholder';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Log In — Homework Tracker',
  description: 'Log in to your Homework Tracker parent workspace with Google. See homework progress, points, and rewards for every child.',
  alternates: { canonical: '/login' },
};

export default function Login() { return <AuthPlaceholder mode="login" />; }
