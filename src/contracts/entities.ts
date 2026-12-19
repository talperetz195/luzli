export type TaskCategory = 'study' | 'personal' | 'social' | 'work';
export type TaskOrigin = 'moodle' | 'quick_add' | 'brain_dump' | 'manual';
export type TaskStatus = 'open' | 'done' | 'archived';
export type TaskDifficulty = 'light' | 'medium' | 'hard';
export type WorkMethodId = 'pomodoro' | 'flowtime';

export interface TaskStep {
  id: string;
  title: string;
  estimatedMinutes: number;
  done: boolean;
  createdBy: 'llm' | 'user';
}

export interface Task {
  id: string;
  title: string;
  category: TaskCategory;
  origin: TaskOrigin;
  sourceId?: string;
  dueAt?: string;
  sourceDueAt?: string;
  pendingSourceDueAt?: string;
  sourceMovedEarlierAlert?: boolean;
  removedFromSource?: boolean;
  estimatedMinutes?: number;
  difficulty?: TaskDifficulty;
  steps: TaskStep[];
  status: TaskStatus;
  editedFields: string[];
  createdAt: string;
  updatedAt: string;
  fieldUpdatedAt: Record<string, string>;
  scheduledDate?: string; // YYYY-MM-DD local override e.g. via "העבר למחר"
  notes?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  startAt: string;
  endAt: string;
  source: 'ics' | 'manual';
  category: TaskCategory;
}

export type PeakHours = number[][]; // 7 weekdays x 24 hours (0..1)

export interface LearnedValue<T> {
  value: T;
  source: 'onboarding' | 'learned' | 'user';
  updatedAt: string;
}

export interface ProtectedTime {
  id: string;
  labelHe: string;
  kind: 'social' | 'rest' | 'personal';
  weekday: number; // 0 = Sun ... 6 = Sat
  startMinute: number;
  endMinute: number;
  source: 'onboarding' | 'user';
}

export interface ReminderSettings {
  maxPerDay: number; // strictly 0..3
  quietStartMinute: number; // e.g., 21:30 -> 1290
  quietEndMinute: number; // e.g., 08:00 -> 480
}

export interface OnboardingAnswers {
  purpose?: 'study' | 'study_work' | 'work' | 'personal';
  priority?: 'deadlines' | 'less_stress' | 'balance' | 'routine';
  difficulty?: 'starting' | 'estimating' | 'remembering' | 'focusing';
  peakTime?: 'morning' | 'noon' | 'evening' | 'varies';
}

export interface UserProfile {
  id: string;
  timeZone: string;
  createdAt: string;
  onboarding: OnboardingAnswers;
  peakHours: LearnedValue<PeakHours>;
  paceMultiplier: LearnedValue<{ study: number; personal: number }>;
  focusMinutes: LearnedValue<number>;
  dailyLoadRatio: LearnedValue<number>;
  homeEmphasis: LearnedValue<string>;
  breakdown: LearnedValue<{ mode: 'auto' | 'manual'; stepMinutes: number }>;
  methodId: LearnedValue<WorkMethodId>;
  reminders: LearnedValue<ReminderSettings>;
  protectedTimes: ProtectedTime[];
}

export type BehaviorEvent =
  | { id: string; type: 'completed'; at: string; taskId: string; plannedMinutes: number; actualMinutes: number }
  | { id: string; type: 'task_feedback'; at: string; taskId: string; rating: 'hard' | 'ok' | 'good' }
  | { id: string; type: 'postponed'; at: string; taskId: string; postponedTo: string }
  | { id: string; type: 'interrupted'; at: string; taskId: string; focusedMinutes: number }
  | { id: string; type: 'reminder'; at: string; outcome: 'acted' | 'ignored'; hour: number }
  | { id: string; type: 'weekly_check_in'; at: string; load: 'too_little' | 'just_right' | 'too_much' };
