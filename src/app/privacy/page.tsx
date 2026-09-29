import { LegalPage, PolicySections } from '../legal';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Privacy Policy — Homework Tracker', alternates: { canonical: '/privacy' } };

export default function Privacy(){return <LegalPage title="Privacy Policy" intro="This Privacy Policy explains how Homework Tracker processes information when you use Homework Tracker for Kids. This product draft must be reviewed and completed before production launch."><PolicySections/><h2>Contact</h2><p>Privacy contact: privacy@homework-kid.online<br/>General support: support@homework-kid.online<br/>Privacy contact for the service: privacy@homework-kid.online</p></LegalPage>}
