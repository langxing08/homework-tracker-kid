import type { Task } from './tasks';

export const initialTasks: Task[] = [
  { id: 'fractions', description: 'Pages 12-14, show your work for word problems.', type: 'homework', subject: 'Math', title: 'Fractions worksheet', taskDate: '2026-09-21', status: 'pending', points: 2 },
  { id: 'chapter', type: 'homework', subject: 'Reading', title: 'Read Chapter 4', taskDate: '2026-09-22', status: 'pending', points: 2 },
  { id: 'science', description: 'Label the organelles and color-code the mitochondria.', type: 'homework', subject: 'Science', title: 'Plant Cell diagram', taskDate: '2026-09-24', taskTime: '5:00 PM', status: 'pending', points: 3 },
  { id: 'piano', description: 'Warm up with scales, then practice the new piece hands separately.', type: 'class', subject: 'Music', title: 'Piano lesson', taskDate: '2026-09-24', taskTime: '4:30 PM', endTime: '5:30 PM', status: 'pending', points: 1, scheduled: true },
  { id: 'vocab', description: 'Unit 3 list: say each word aloud twice before writing it.', type: 'practice', subject: 'English', title: 'Vocabulary review', taskDate: '2026-09-24', status: 'pending', points: 2 },
  { id: 'history', description: 'Cover lessons 2.1-2.4; timeline needs at least 8 events.', type: 'homework', subject: 'History', title: 'History timeline', taskDate: '2026-09-23', status: 'pending', points: 2 },
  { id: 'multiplication', type: 'homework', subject: 'Math', title: 'Multiplication practice', taskDate: '2026-09-23', status: 'pending', points: 2 },
  { id: 'lab', type: 'homework', subject: 'Science', title: 'Lab notes write-up', taskDate: '2026-09-23', status: 'pending', points: 2 },
  { id: 'sketchbook', type: 'practice', subject: 'Art', title: 'Sketchbook page', taskDate: '2026-09-24', status: 'pending', points: 2 },
  { id: 'swim', type: 'class', subject: 'PE', title: 'Swim practice', taskDate: '2026-09-24', taskTime: '6:00 PM', endTime: '7:00 PM', status: 'pending', points: 1, scheduled: true },
  { id: 'word-problems', type: 'homework', subject: 'Math', title: 'Word problems set 3', taskDate: '2026-09-24', status: 'pending', points: 2 },
  { id: 'friday-reading', description: 'Any book you like - 20 minutes is enough.', type: 'homework', subject: 'Reading', title: 'Independent reading', taskDate: '2026-09-25', status: 'pending', points: 2 },
];

export const weekStart = '2026-09-21';
export const today = '2026-09-24';
export const weekEnd = '2026-09-27';
