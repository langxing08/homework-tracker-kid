import { redirect } from 'next/navigation';

export default function TaskDetailRedirect() {
  redirect('/app/tasks');
}
