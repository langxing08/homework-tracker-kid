// Moved to /guides/weekly-homework-schedule-template
// (strat-2026-12-21-c75a474e): the two schedule guides duplicated every
// heading; the old page's unique new-semester content now lives in the
// weekly template's "Second-Semester Restart" section. This route is a
// permanent redirect so old links and search entries follow the merge.
import { permanentRedirect } from 'next/navigation';

export default function Page() {
  permanentRedirect('/guides/weekly-homework-schedule-template');
}
