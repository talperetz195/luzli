import type { CalendarEvent, Task, TaskCategory, TaskStep, UserProfile } from '../contracts/entities.ts';

/**
 * Live Israel time helpers + optional fixture Monday (Dec 14, 2026 09:00).
 */
export const FIXTURE_MONDAY_YMD = '2026-12-14';
export const DEMO_NOW_MINUTES = 9 * 60; // 09:00

export function getLiveIsraelNow(): { ymd: string; minutes: number; hhmm: string } {
  const now = new Date();
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jerusalem',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const map: Record<string, string> = {};
    for (const p of parts) {
      map[p.type] = p.value;
    }
    const hourNum = Number(map.hour === '24' ? '0' : map.hour);
    const minNum = Number(map.minute);
    const ymd = `${map.year}-${map.month}-${map.day}`;
    const hhmm = `${String(hourNum).padStart(2, '0')}:${String(minNum).padStart(2, '0')}`;
    return { ymd, minutes: hourNum * 60 + minNum, hhmm };
  } catch {
    const il = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    const ymd = il.toISOString().slice(0, 10);
    const h = il.getUTCHours();
    const m = il.getUTCMinutes();
    return {
      ymd,
      minutes: h * 60 + m,
      hhmm: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    };
  }
}

export const DEMO_TODAY_YMD = getLiveIsraelNow().ymd;

export const PREPARED_QUICK_ADD_EXAMPLES = [
  "עבודה בסטטיסטיקה עד יום ה'",
  'לסכם מאמר בפסיכולוגיה מחר בבוקר 45 דקות',
  'לקנות חלב בדרך הביתה',
  "להתכונן לבוחן ביום ג' עם תרגול שאלות",
];

export const SAMPLE_BRAIN_DUMP = `להחזיר ספר לספרייה עד מחר
להוריד מצגת מהמודל לסטטיסטיקה
לשלוח מייל למתרגלת על שאלה 4
לקנות מחברת חדשה`;

const HEBREW_WEEKDAY_TARGETS: { token: string; targetWeekday?: number; fixedOffset?: number; label: string }[] = [
  { token: 'יום א', targetWeekday: 0, label: "יום א'" },
  { token: "יום א'", targetWeekday: 0, label: "יום א'" },
  { token: 'ראשון', targetWeekday: 0, label: "יום א'" },
  { token: 'יום ב', targetWeekday: 1, label: "יום ב'" },
  { token: "יום ב'", targetWeekday: 1, label: "יום ב'" },
  { token: 'יום ג', targetWeekday: 2, label: "יום ג'" },
  { token: "יום ג'", targetWeekday: 2, label: "יום ג'" },
  { token: 'שלישי', targetWeekday: 2, label: "יום ג'" },
  { token: 'יום ד', targetWeekday: 3, label: "יום ד'" },
  { token: "יום ד'", targetWeekday: 3, label: "יום ד'" },
  { token: 'רביעי', targetWeekday: 3, label: "יום ד'" },
  { token: 'יום ה', targetWeekday: 4, label: "יום ה'" },
  { token: "יום ה'", targetWeekday: 4, label: "יום ה'" },
  { token: 'חמישי', targetWeekday: 4, label: "יום ה'" },
  { token: 'יום ו', targetWeekday: 5, label: "יום ו'" },
  { token: "יום ו'", targetWeekday: 5, label: "יום ו'" },
  { token: 'שישי', targetWeekday: 5, label: "יום ו'" },
  { token: 'מחר', fixedOffset: 1, label: 'מחר' },
  { token: 'היום', fixedOffset: 0, label: 'היום' },
];

export function addDaysYmd(baseYmd: string, days: number): string {
  const [y, m, d] = baseYmd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function isoToLocalParts(iso: string): { ymd: string; minutes: number; weekday: number; hhmm: string } {
  const date = new Date(iso);
  // Israel winter time in December 2026 is UTC+2
  const ilMs = date.getTime() + 2 * 60 * 60 * 1000;
  const il = new Date(ilMs);
  const ymd = il.toISOString().slice(0, 10);
  const h = il.getUTCHours();
  const m = il.getUTCMinutes();
  const hhmm = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  return {
    ymd,
    minutes: h * 60 + m,
    weekday: il.getUTCDay(),
    hhmm,
  };
}

export function minutesToHHMM(min: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(min)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatShortHeDate(isoOrYmd: string): string {
  const ymd = isoOrYmd.includes('T') ? isoToLocalParts(isoOrYmd).ymd : isoOrYmd;
  const [, m, d] = ymd.split('-').map(Number);
  return `${d}.${m}`;
}

export function formatWeekdayHe(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const names = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  return `יום ${names[dt.getUTCDay()]}`;
}

export interface QuickAddResult {
  task: Task;
  summaryHe: string;
  understoodStructured: boolean;
}

export function parseQuickAddSentence(
  raw: string,
  origin: 'quick_add' | 'brain_dump' = 'quick_add',
  todayYmd: string = DEMO_TODAY_YMD
): QuickAddResult {
  const cleaned = raw.trim();
  const nowIso = `${todayYmd}T07:00:00Z`;

  // Detect weekday / relative day dynamically relative to todayYmd
  const [ty, tm, td] = todayYmd.split('-').map(Number);
  const baseWeekday = new Date(Date.UTC(ty, tm - 1, td)).getUTCDay();

  let dayLabel: string | undefined;
  let dueYmd: string | undefined;
  for (const rule of HEBREW_WEEKDAY_TARGETS) {
    if (cleaned.includes(rule.token)) {
      dayLabel = rule.label;
      let offset = 0;
      if (typeof rule.fixedOffset === 'number') {
        offset = rule.fixedOffset;
      } else if (typeof rule.targetWeekday === 'number') {
        offset = (rule.targetWeekday - baseWeekday + 7) % 7;
        if (offset === 0) offset = 7;
      }
      dueYmd = addDaysYmd(todayYmd, offset);
      break;
    }
  }

  // Detect explicit duration e.g. "45 דקות" or "שעה"
  let estimatedMinutes: number | undefined;
  const minMatch = cleaned.match(/(\d+)\s*דק/);
  if (minMatch) {
    estimatedMinutes = Math.max(10, Math.min(240, parseInt(minMatch[1], 10)));
  } else if (cleaned.includes('שעה וחצי')) {
    estimatedMinutes = 90;
  } else if (cleaned.includes('שעה')) {
    estimatedMinutes = 60;
  }

  // Detect category
  let category: TaskCategory = 'personal';
  if (
    /סטטיסטיקה|פסיכולוגיה|כתיבה|עבודה|תרגיל|בוחן|מאמר|קריאה|סמינר|מבחן|קורס|מודל|מצגת|מתרגלת|הרצאה|לסכם|ספר/.test(
      cleaned
    )
  ) {
    category = 'study';
  } else if (/סבתא|חברים|משפחה|טלפון|להתקשר/.test(cleaned)) {
    category = 'social';
  } else if (/משמרת|עבודה במשרד/.test(cleaned)) {
    category = 'work';
  }

  const understoodStructured = Boolean(dayLabel || estimatedMinutes || category === 'study');
  const firstStepMinutes = estimatedMinutes ? Math.min(15, estimatedMinutes) : 15;
  const totalEst = estimatedMinutes ?? (category === 'study' ? 45 : 20);

  const firstStepTitle =
    category === 'study'
      ? 'לפתוח את הקובץ ולעבור על הנקודות הראשונות'
      : 'להתחיל בצעד ראשון קטן';

  const steps: TaskStep[] = understoodStructured
    ? [
        {
          id: `step-${Date.now()}-1`,
          title: firstStepTitle,
          estimatedMinutes: firstStepMinutes,
          done: false,
          createdBy: 'llm',
        },
      ]
    : [];

  const dueAt = dueYmd ? `${dueYmd}T19:59:00Z` : undefined;

  const task: Task = {
    id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: cleaned,
    category,
    origin,
    dueAt,
    estimatedMinutes: totalEst,
    difficulty: category === 'study' ? 'medium' : 'light',
    steps,
    status: 'open',
    editedFields: [],
    createdAt: nowIso,
    updatedAt: nowIso,
    fieldUpdatedAt: {},
  };

  let summaryHe = '';
  if (dayLabel && understoodStructured) {
    summaryHe = `נוסף ל${dayLabel}, צעד ראשון של ${firstStepMinutes} דקות`;
  } else if (understoodStructured) {
    summaryHe = `נוסף ללוח · צעד ראשון של ${firstStepMinutes} דקות`;
  } else {
    // Graceful fallback: never shows an error, saves task cleanly as-is
    summaryHe = 'נשמר כמו שהוא ברשימת המשימות שלך';
  }

  return { task, summaryHe, understoodStructured };
}

export function generateBreakdownSteps(task: Task): TaskStep[] {
  const total = Math.max(30, task.estimatedMinutes ?? 60);
  const title = task.title;

  if (title.includes('טיוטת עבודה') || title.includes('כתיבה')) {
    return [
      { id: `${task.id}-s1`, title: 'לבנות שלד ראשי של ראשי פרקים', estimatedMinutes: 25, done: false, createdBy: 'llm' },
      { id: `${task.id}-s2`, title: 'לכתוב פסקת פתיחה ושאלת מחקר', estimatedMinutes: 35, done: false, createdBy: 'llm' },
      { id: `${task.id}-s3`, title: 'לנסח גוף ראשון מתוך המקורות', estimatedMinutes: 45, done: false, createdBy: 'llm' },
      { id: `${task.id}-s4`, title: 'קריאה רצופה ותיקון זרימה', estimatedMinutes: 30, done: false, createdBy: 'llm' },
    ];
  }

  if (title.includes('בוחן') || title.includes('מבחן')) {
    return [
      { id: `${task.id}-s1`, title: 'לעבור על סיכומי ההרצאות ולסמן נוסחאות', estimatedMinutes: 30, done: false, createdBy: 'llm' },
      { id: `${task.id}-s2`, title: 'לפתור 3 שאלות תרגול לדוגמה', estimatedMinutes: 45, done: false, createdBy: 'llm' },
      { id: `${task.id}-s3`, title: 'לחזור על טעויות ושאלות שהיו קשות', estimatedMinutes: 30, done: false, createdBy: 'llm' },
    ];
  }

  if (title.includes('קריאה') || title.includes('מאמר')) {
    return [
      { id: `${task.id}-s1`, title: 'סריקה מהירה של כותרות וסיכום', estimatedMinutes: 15, done: false, createdBy: 'llm' },
      { id: `${task.id}-s2`, title: 'קריאה וסימון רעיונות מרכזיים', estimatedMinutes: 30, done: false, createdBy: 'llm' },
      { id: `${task.id}-s3`, title: 'כתיבת 3 נקודות קצרות לזיכרון', estimatedMinutes: 15, done: false, createdBy: 'llm' },
    ];
  }

  // Generic 15–45 min chunks
  const chunkCount = Math.max(2, Math.min(4, Math.ceil(total / 35)));
  const chunkMins = Math.max(15, Math.min(45, Math.round(total / chunkCount / 5) * 5));
  return Array.from({ length: chunkCount }, (_, i) => ({
    id: `${task.id}-s${i + 1}`,
    title:
      i === 0
        ? `התחלה רגועה: פתיחה והתארגנות על "${title}"`
        : i === chunkCount - 1
        ? 'סגירה, בדיקה וסיום'
        : `חלק ${i + 1} מתוך ${chunkCount}`,
    estimatedMinutes: chunkMins,
    done: false,
    createdBy: 'llm' as const,
  }));
}

export interface TimelineBlock {
  id: string;
  kind: 'calendar' | 'task' | 'protected' | 'break';
  title: string;
  subtitle: string;
  reasonHe?: string;
  startMinute: number;
  endMinute: number;
  taskId?: string;
  category: TaskCategory | 'protected';
}

export function buildDailyTimeline(
  ymd: string,
  tasks: Task[],
  calendar: CalendarEvent[],
  profile: UserProfile,
  todayYmd: string = getLiveIsraelNow().ymd,
  nowMinutes: number = DEMO_NOW_MINUTES
): { blocks: TimelineBlock[]; freeMinutesLeft: number } {
  const blocks: TimelineBlock[] = [];
  const [y, m, d] = ymd.split('-').map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();

  // 1. Calendar events for this day
  const dayCal = calendar.filter((ev) => isoToLocalParts(ev.startAt).ymd === ymd);
  for (const ev of dayCal) {
    const s = isoToLocalParts(ev.startAt);
    const e = isoToLocalParts(ev.endAt);
    blocks.push({
      id: `tl-${ev.id}`,
      kind: 'calendar',
      title: ev.title,
      subtitle: `${s.hhmm}–${e.hhmm} · יומן קבוע`,
      startMinute: s.minutes,
      endMinute: e.minutes,
      category: ev.category,
    });
  }

  // 2. Protected times for this weekday
  const dayProtected = profile.protectedTimes.filter((pt) => pt.weekday === weekday);
  for (const pt of dayProtected) {
    blocks.push({
      id: `tl-${pt.id}`,
      kind: 'protected',
      title: `זמן מוגן: ${pt.labelHe}`,
      subtitle: `${minutesToHHMM(pt.startMinute)}–${minutesToHHMM(pt.endMinute)} · לא מתוכננות משימות`,
      reasonHe: 'שמירה על מנוחה ואיזון',
      startMinute: pt.startMinute,
      endMinute: pt.endMinute,
      category: 'protected',
    });
  }

  // Find free slots between 09:00 (or current time today) and 21:00
  const dayStart = ymd === todayYmd ? Math.max(9 * 60, nowMinutes) : 9 * 60;
  const dayEnd = 21 * 60;
  const busy = blocks
    .map((b) => ({ start: b.startMinute, end: b.endMinute }))
    .sort((a, b) => a.start - b.start);

  const freeSlots: { start: number; end: number }[] = [];
  let cursor = dayStart;
  for (const b of busy) {
    if (b.start > cursor) {
      freeSlots.push({ start: cursor, end: Math.min(b.start, dayEnd) });
    }
    cursor = Math.max(cursor, b.end);
  }
  if (cursor < dayEnd) {
    freeSlots.push({ start: cursor, end: dayEnd });
  }

  const totalRawFree = freeSlots.reduce((acc, s) => acc + Math.max(0, s.end - s.start), 0);
  const effectiveFreeMinutes = Math.round(totalRawFree * profile.dailyLoadRatio.value);

  // Place open tasks cleanly into free slots
  const openTasks = tasks
    .filter((t) => t.status === 'open' && !t.removedFromSource)
    .filter((t) => !t.scheduledDate || t.scheduledDate === ymd);

  let taskIdx = 0;
  let usedTaskMinutes = 0;

  for (const slot of freeSlots) {
    let slotCursor = slot.start;
    // Leave small 10m transition after calendar event if needed
    while (taskIdx < openTasks.length && slot.end - slotCursor >= 20 && usedTaskMinutes < effectiveFreeMinutes) {
      const t = openTasks[taskIdx];
      taskIdx++;

      const nextStep = t.steps.find((s) => !s.done);
      const rawDuration = nextStep ? nextStep.estimatedMinutes : Math.min(45, t.estimatedMinutes ?? 25);
      const pace = t.category === 'study' ? profile.paceMultiplier.value.study : profile.paceMultiplier.value.personal;
      const adjusted = Math.min(slot.end - slotCursor, Math.max(15, Math.round((rawDuration * pace) / 5) * 5));

      if (adjusted < 15) break;

      const peakScore = profile.peakHours.value[weekday]?.[Math.floor(slotCursor / 60)] ?? 0.5;
      let reasonHe = 'חלון פנוי שמתאים למשימה קצרה';
      if (peakScore >= 0.85) {
        reasonHe = 'שעות השיא שלך';
      } else if (t.difficulty === 'light' || t.category !== 'study') {
        reasonHe = 'משימה קלה לשעות רגועות יותר';
      } else if (slotCursor >= 12 * 60 && slotCursor <= 14 * 60) {
        reasonHe = 'חלון נוח בין הרצאות';
      }

      blocks.push({
        id: `tl-task-${t.id}`,
        kind: 'task',
        title: nextStep ? `${t.title} — ${nextStep.title}` : t.title,
        subtitle: `${minutesToHHMM(slotCursor)}–${minutesToHHMM(slotCursor + adjusted)} · ${adjusted} דקות`,
        reasonHe,
        startMinute: slotCursor,
        endMinute: slotCursor + adjusted,
        taskId: t.id,
        category: t.category,
      });

      slotCursor += adjusted + 10; // gentle 10m breathing space
      usedTaskMinutes += adjusted;
    }
  }

  blocks.sort((a, b) => a.startMinute - b.startMinute);

  return {
    blocks,
    freeMinutesLeft: Math.max(0, effectiveFreeMinutes - usedTaskMinutes),
  };
}

export function getNowTasks(tasks: Task[], todayYmd: string = DEMO_TODAY_YMD): Task[] {
  return tasks
    .filter((t) => t.status === 'open' && !t.removedFromSource)
    .filter((t) => !t.scheduledDate || t.scheduledDate <= todayYmd)
    .sort((a, b) => {
      const da = a.dueAt ? new Date(a.dueAt).getTime() : Number.MAX_SAFE_INTEGER;
      const db = b.dueAt ? new Date(b.dueAt).getTime() : Number.MAX_SAFE_INTEGER;
      return da - db;
    })
    .slice(0, 5);
}
