import { LegalPage } from '../legal';
import ConsentReset from '@/components/consent-reset';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Cookie Policy — Homework Tracker', alternates: { canonical: '/cookies' } };

export default function Cookies(){return <LegalPage title="Cookie Policy" intro="This Cookie Policy explains how Homework Tracker uses cookies and similar browser storage in Homework Tracker for Kids. This is a product draft; confirm the final technical implementation before production launch."><h2>Strictly necessary cookies</h2><p>Necessary cookies may support secure parent login, security controls, essential consent choices, child-area sessions, routing, and availability. They must not be used for advertising or unrelated profiling.</p><h2>Optional analytics</h2><p>Optional analytics are off by default and load only after required consent. Google Analytics 4 runs on public and parent-facing pages. Microsoft Clarity runs only on authenticated parent pages. Neither is loaded in the child area, and neither loads until you accept.</p><h2>Consent and controls</h2><p>Rejecting optional analytics must not block core features. You can change or withdraw your choice: <ConsentReset/>.</p><h2>Contact</h2><p>privacy@homework-kid.online<br/>support@homework-kid.online</p></LegalPage>}
