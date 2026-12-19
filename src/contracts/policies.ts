import type { ReminderSettings } from './entities.ts';

export const MAX_NOW_TASKS = 5;
export const MAX_REMINDERS_PER_DAY = 3;

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  maxPerDay: 3,
  quietStartMinute: 21 * 60 + 30, // 21:30
  quietEndMinute: 8 * 60, // 08:00
};
