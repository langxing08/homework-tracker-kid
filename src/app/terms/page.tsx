import { LegalPage } from '../legal';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Terms — Homework Tracker', alternates: { canonical: '/terms' } };

export default function Terms(){return <LegalPage title="Terms" intro="The Terms page is a frontend placeholder and must be finalized and legally reviewed before production publication."><h2>Parent-controlled service</h2><p>Homework Tracker is designed for parents and guardians. Children use only a limited area created by the parent and cannot create independent accounts or manage billing.</p><h2>Service scope</h2><p>The MVP is focused on school homework and parent-assigned learning tasks. It is not a chore tracker, school LMS, medical service, or professional advice service.</p><h2>Contact</h2><p>support@homework-kid.online</p></LegalPage>}
