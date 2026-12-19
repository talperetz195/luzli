/*
 * Mock data: one fictional student ("נוי"), one week in December 2026.
 * Used by Tal's prototype and by tests in every package. Fictional, no real people.
 * Israel is UTC+2 in December, so 09:00 local = 07:00Z.
 */
import type {
  BehaviorEvent,
  CalendarEvent,
  PeakHours,
  Task,
  UserProfile,
} from '../entities.ts';
import { DEFAULT_REMINDER_SETTINGS } from '../policies.ts';

/** Monday 14 Dec 2026, 09:00 in Israel. */
export const FIXTURE_NOW = '2026-12-14T07:00:00Z';
export const FIXTURE_TIME_ZONE = 'Asia/Jerusalem';

const T0 = '2026-12-01T08:00:00Z';

/** Morning person: focus peaks 09:00–12:00 local, dips after lunch, low at night. */
const dayCurve: number[] = [
  0, 0, 0, 0, 0, 0, 0.1, 0.3, 0.6, 0.9, 1, 0.9, 0.6, 0.4, 0.5, 0.6, 0.6, 0.5, 0.4, 0.4, 0.3, 0.2, 0.1, 0,
];
const peakHours: PeakHours = Array.from({ length: 7 }, () => [...dayCurve]);

export const studentProfile: UserProfile = {
  id: 'user-noy',
  timeZone: FIXTURE_TIME_ZONE,
  createdAt: T0,
  onboarding: { purpose: 'study', priority: 'balance', difficulty: 'starting', peakTime: 'morning' },
  peakHours: { value: peakHours, source: 'learned', updatedAt: '2026-12-13T20:00:00Z' },
  paceMultiplier: { value: { study: 1.3, personal: 1 }, source: 'learned', updatedAt: '2026-12-13T20:00:00Z' },
  focusMinutes: { value: 25, source: 'onboarding', updatedAt: T0 },
  dailyLoadRatio: { value: 0.7, source: 'onboarding', updatedAt: T0 },
  homeEmphasis: { value: 'balance', source: 'onboarding', updatedAt: T0 },
  breakdown: { value: { mode: 'auto', stepMinutes: 15 }, source: 'onboarding', updatedAt: T0 },
  methodId: { value: 'pomodoro', source: 'onboarding', updatedAt: T0 },
  reminders: { value: DEFAULT_REMINDER_SETTINGS, source: 'onboarding', updatedAt: T0 },
  protectedTimes: [
    { id: 'pt-thu-friends', labelHe: 'ערב עם חברים', kind: 'social', weekday: 4, startMinute: 19 * 60, endMinute: 23 * 60, source: 'onboarding' },
    { id: 'pt-fri-rest', labelHe: 'מנוחה', kind: 'rest', weekday: 5, startMinute: 14 * 60, endMinute: 23 * 60 + 59, source: 'user' },
  ],
};

const task = (t: Partial<Task> & Pick<Task, 'id' | 'title' | 'category' | 'origin'>): Task => ({
  steps: [],
  status: 'open',
  editedFields: [],
  createdAt: T0,
  updatedAt: T0,
  fieldUpdatedAt: {},
  ...t,
});

export const studentTasks: Task[] = [
  task({
    id: 'task-stats-hw3',
    title: 'סטטיסטיקה – תרגיל 3',
    category: 'study',
    origin: 'moodle',
    sourceId: 'moodle:stats-hw3',
    dueAt: '2026-12-17T21:59:00Z',
    sourceDueAt: '2026-12-17T21:59:00Z',
    estimatedMinutes: 120,
    difficulty: 'hard',
    steps: [
      { id: 'step-1', title: 'לקרוא את השאלות ולסמן מה לא ברור', estimatedMinutes: 15, done: true, createdBy: 'llm' },
      { id: 'step-2', title: 'לפתור שאלות 1–2', estimatedMinutes: 45, done: false, createdBy: 'llm' },
      { id: 'step-3', title: 'לפתור שאלות 3–4', estimatedMinutes: 45, done: false, createdBy: 'llm' },
      { id: 'step-4', title: 'לבדוק ולהגיש', estimatedMinutes: 15, done: false, createdBy: 'llm' },
    ],
  }),
  task({
    id: 'task-psych-reading',
    title: 'מבוא לפסיכולוגיה – קריאה לשבוע 8',
    category: 'study',
    origin: 'moodle',
    sourceId: 'moodle:psych-week8',
    dueAt: '2026-12-15T22:00:00Z',
    sourceDueAt: '2026-12-15T22:00:00Z',
    estimatedMinutes: 60,
    difficulty: 'light',
  }),
  task({
    id: 'task-writing-draft',
    title: 'כתיבה אקדמית – טיוטת עבודה',
    category: 'study',
    origin: 'moodle',
    sourceId: 'moodle:writing-draft',
    // The user set an earlier personal date; Moodle later extended the deadline.
    dueAt: '2026-12-20T20:00:00Z',
    sourceDueAt: '2026-12-24T21:59:00Z',
    pendingSourceDueAt: '2026-12-24T21:59:00Z',
    editedFields: ['dueAt'],
    fieldUpdatedAt: { dueAt: '2026-12-10T18:00:00Z' },
    estimatedMinutes: 240,
    difficulty: 'hard',
  }),
  task({
    id: 'task-stats-quiz',
    title: 'סטטיסטיקה – בוחן אמצע',
    category: 'study',
    origin: 'moodle',
    sourceId: 'moodle:stats-quiz',
    dueAt: '2026-12-22T08:00:00Z',
    sourceDueAt: '2026-12-22T08:00:00Z',
    estimatedMinutes: 180,
    difficulty: 'medium',
  }),
  task({
    id: 'task-psych-forum',
    title: 'מבוא לפסיכולוגיה – תגובה בפורום',
    category: 'study',
    origin: 'moodle',
    sourceId: 'moodle:psych-forum',
    dueAt: '2026-12-16T21:59:00Z',
    sourceDueAt: '2026-12-16T21:59:00Z',
    estimatedMinutes: 20,
    difficulty: 'light',
    removedFromSource: true,
  }),
  task({
    id: 'task-writing-sources',
    title: 'כתיבה אקדמית – רשימת מקורות',
    category: 'study',
    origin: 'moodle',
    sourceId: 'moodle:writing-sources',
    dueAt: '2026-12-18T10:00:00Z',
    sourceDueAt: '2026-12-18T10:00:00Z',
    estimatedMinutes: 45,
    difficulty: 'medium',
  }),
  task({
    id: 'task-pharmacy',
    title: 'לאסוף תרופות מבית המרקחת',
    category: 'personal',
    origin: 'quick_add',
    dueAt: '2026-12-15T16:00:00Z',
    estimatedMinutes: 20,
  }),
  task({
    id: 'task-call-grandma',
    title: 'להתקשר לסבתא',
    category: 'social',
    origin: 'brain_dump',
    estimatedMinutes: 15,
  }),
];

export const studentCalendar: CalendarEvent[] = [
  { id: 'ev-stats-lecture', title: 'הרצאה: סטטיסטיקה', startAt: '2026-12-14T08:00:00Z', endAt: '2026-12-14T10:00:00Z', source: 'ics', category: 'study' },
  { id: 'ev-psych-lecture', title: 'הרצאה: מבוא לפסיכולוגיה', startAt: '2026-12-14T12:00:00Z', endAt: '2026-12-14T14:00:00Z', source: 'ics', category: 'study' },
  { id: 'ev-work-shift', title: 'משמרת בבית קפה', startAt: '2026-12-15T14:00:00Z', endAt: '2026-12-15T19:00:00Z', source: 'manual', category: 'work' },
  { id: 'ev-writing-seminar', title: 'סמינר: כתיבה אקדמית', startAt: '2026-12-16T07:00:00Z', endAt: '2026-12-16T09:00:00Z', source: 'ics', category: 'study' },
  { id: 'ev-stats-practice', title: 'תרגול: סטטיסטיקה', startAt: '2026-12-17T10:00:00Z', endAt: '2026-12-17T11:30:00Z', source: 'ics', category: 'study' },
];

export const studentBehavior: BehaviorEvent[] = [
  { id: 'be-1', type: 'completed', at: '2026-12-10T08:30:00Z', taskId: 'task-old-1', plannedMinutes: 30, actualMinutes: 40 },
  { id: 'be-2', type: 'task_feedback', at: '2026-12-10T08:31:00Z', taskId: 'task-old-1', rating: 'good' },
  { id: 'be-3', type: 'postponed', at: '2026-12-10T18:00:00Z', taskId: 'task-old-2', postponedTo: '2026-12-11T08:00:00Z' },
  { id: 'be-4', type: 'interrupted', at: '2026-12-11T14:20:00Z', taskId: 'task-old-2', focusedMinutes: 8 },
  { id: 'be-5', type: 'reminder', at: '2026-12-12T19:00:00Z', outcome: 'ignored', hour: 21 },
  { id: 'be-6', type: 'weekly_check_in', at: '2026-12-13T19:00:00Z', load: 'too_much' },
];
