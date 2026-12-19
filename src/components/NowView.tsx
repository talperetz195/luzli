import React, { useState } from 'react';
import {
  Calendar,
  Check,
  ChevronLeft,
  Layers,
  ListChecks,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import type { Task, UserProfile } from '../contracts/entities.ts';
import { MAX_NOW_TASKS } from '../contracts/policies.ts';
import {
  addDaysYmd,
  formatShortHeDate,
  formatWeekdayHe,
  parseQuickAddSentence,
  PREPARED_QUICK_ADD_EXAMPLES,
  SAMPLE_BRAIN_DUMP,
} from '../utils/hebrewParser.ts';

interface QuickConfirmation {
  taskId: string;
  summaryHe: string;
  title: string;
  dayYmd: string;
}

interface NowViewProps {
  nowTasks: Task[];
  totalOpenCount: number;
  freeMinutesToday: number;
  profile: UserProfile;
  todayYmd: string;
  returningAfterBreak: boolean;
  onDismissWelcomeBack: () => void;
  onQuickAddTask: (task: Task) => void;
  onBrainDumpTasks: (tasks: Task[]) => void;
  onUndoTask: (taskId: string) => void;
  onUpdateTaskTitle: (taskId: string, newTitle: string) => void;
  onUpdateTaskDay: (taskId: string, dayYmd: string) => void;
  onToggleTaskDone: (task: Task) => void;
  onStartFocus: (task: Task) => void;
  onOpenBreakdown: (task: Task) => void;
  onNavigate: (tab: 'now' | 'timeline' | 'all' | 'moodle' | 'settings') => void;
}

export function NowView({
  nowTasks,
  totalOpenCount,
  freeMinutesToday,
  profile,
  todayYmd,
  returningAfterBreak,
  onDismissWelcomeBack,
  onQuickAddTask,
  onBrainDumpTasks,
  onUndoTask,
  onUpdateTaskTitle,
  onUpdateTaskDay,
  onToggleTaskDone,
  onStartFocus,
  onOpenBreakdown,
  onNavigate,
}: NowViewProps) {
  const [inputValue, setInputValue] = useState('');
  const [selectedDayYmd, setSelectedDayYmd] = useState<string>('auto');
  const [confirmation, setConfirmation] = useState<QuickConfirmation | null>(null);
  const [isEditingAdded, setIsEditingAdded] = useState(false);
  const [editDraft, setEditDraft] = useState('');
  const [editDayYmd, setEditDayYmd] = useState<string>('auto');
  const [showBrainDump, setShowBrainDump] = useState(false);
  const [brainDumpText, setBrainDumpText] = useState('');
  const [brainDumpDayYmd, setBrainDumpDayYmd] = useState<string>('auto');

  const visibleNowTasks = nowTasks.slice(0, MAX_NOW_TASKS);
  const hasProtectedTimes = profile.protectedTimes.length > 0;

  const dayOptions = Array.from({ length: 7 }, (_, i) => {
    const ymd = addDaysYmd(todayYmd, i);
    const shortDate = formatShortHeDate(ymd);
    const weekday = formatWeekdayHe(ymd);
    const prefix = i === 0 ? 'היום · ' : i === 1 ? 'מחר · ' : '';
    return {
      ymd,
      label: `${prefix}${weekday} (${shortDate})`,
    };
  });

  const formatDayLabel = (ymd: string) => {
    const found = dayOptions.find((d) => d.ymd === ymd);
    return found ? found.label : `${formatWeekdayHe(ymd)} (${formatShortHeDate(ymd)})`;
  };

  const submitQuickAdd = (textToParse: string) => {
    const trimmed = textToParse.trim();
    if (!trimmed) return;
    const result = parseQuickAddSentence(trimmed, 'quick_add', todayYmd);
    const chosenDay = selectedDayYmd !== 'auto' ? selectedDayYmd : undefined;

    const finalTask: Task = chosenDay
      ? {
          ...result.task,
          scheduledDate: chosenDay,
          dueAt: `${chosenDay}T19:59:00Z`,
        }
      : result.task;

    onQuickAddTask(finalTask);
    const summaryHe = chosenDay
      ? `נוסף ל${formatDayLabel(chosenDay)}${finalTask.steps[0] ? `, צעד ראשון של ${finalTask.steps[0].estimatedMinutes} דקות` : ''}`
      : result.summaryHe;

    setConfirmation({
      taskId: finalTask.id,
      summaryHe,
      title: finalTask.title,
      dayYmd: chosenDay ?? 'auto',
    });
    setEditDraft(finalTask.title);
    setEditDayYmd(chosenDay ?? 'auto');
    setIsEditingAdded(false);
    setInputValue('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitQuickAdd(inputValue);
  };

  const handleBrainDumpSubmit = () => {
    const lines = brainDumpText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    const chosenDay = brainDumpDayYmd !== 'auto' ? brainDumpDayYmd : undefined;
    const created = lines.map((line) => {
      const parsed = parseQuickAddSentence(line, 'brain_dump', todayYmd).task;
      return chosenDay
        ? { ...parsed, scheduledDate: chosenDay, dueAt: `${chosenDay}T19:59:00Z` }
        : parsed;
    });
    onBrainDumpTasks(created);
    setBrainDumpText('');
    setShowBrainDump(false);
    setConfirmation({
      taskId: created[0].id,
      summaryHe: chosenDay
        ? `נוספו ${created.length} משימות ל${formatDayLabel(chosenDay)}`
        : `נוספו ${created.length} משימות משפיכת מוח`,
      title: `${created.length} משימות חדשות`,
      dayYmd: chosenDay ?? 'auto',
    });
  };

  return (
    <div className="space-y-6">
      {/* Guilt-free welcome back after a break */}
      {returningAfterBreak && (
        <div className="bg-[#EFE5D3]/80 border border-[#DFCBB0] rounded-2xl p-4 flex items-center justify-between gap-4">
          <div>
            <div className="font-display font-semibold text-[#3A492E]">
              ברוכה השבה, נוי
            </div>
            <p className="text-sm text-[#5D6655] mt-0.5">
              לוקחים את זה צעד אחד בכל פעם — בלי חובות ובלי רצפים שנשברים. בחרנו עבורך רק את מה שמתאים להיום.
            </p>
          </div>
          <button
            type="button"
            onClick={onDismissWelcomeBack}
            aria-label="סגור הודעה"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#5D6655] hover:bg-[#DFCBB0]/50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Gentle notice when no protected time is configured */}
      {!hasProtectedTimes && (
        <div className="bg-[#F0C9C2]/40 border border-[#E5BFB8] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#5C3A34]">
            עדיין לא הגדרת זמן מוגן השבוע — אפשר להוסיף ערב פנוי או מנוחה כדי שהלו״ז ישמור עלייך.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="text-sm font-medium text-[#3A492E] underline underline-offset-4 hover:opacity-80 whitespace-nowrap"
          >
            להוספת זמן מוגן
          </button>
        </div>
      )}

      {/* Screen 3: Fixed Quick Add Input at Top of Now */}
      <section className="bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <label htmlFor="quick-add-input" className="text-base font-display font-semibold text-[#3A492E]">
            מה עומד לך על הראש?
          </label>
          <button
            type="button"
            onClick={() => setShowBrainDump(true)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E855B] hover:text-[#3A492E] px-3 py-1.5 rounded-xl bg-[#FAF7EF] border border-[#E5DEC9] transition-colors whitespace-nowrap"
          >
            <Layers className="w-4 h-4" />
            <span>שפיכת מוח (כמה שורות)</span>
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <input
            id="quick-add-input"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder='למשל: "עבודה בסטטיסטיקה עד יום ה׳" — בלי שדות חובה'
            className="flex-1 min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#FAF7EF] border border-[#DFCBB0] text-[#3A492E] placeholder:text-[#8B9183] focus:outline-none focus:ring-2 focus:ring-[#6E855B]"
          />
          <div className="flex gap-2 shrink-0">
            <div className="relative flex items-center">
              <Calendar className="w-4 h-4 text-[#6E855B] absolute right-3 pointer-events-none" />
              <select
                aria-label="לאיזה יום להוסיף"
                value={selectedDayYmd}
                onChange={(e) => setSelectedDayYmd(e.target.value)}
                className="min-h-[48px] pr-9 pl-3 py-2.5 rounded-2xl bg-[#FAF7EF] border border-[#DFCBB0] text-xs font-medium text-[#3A492E] focus:outline-none focus:ring-2 focus:ring-[#6E855B] tabular-nums"
              >
                <option value="auto">לפי הטקסט (אוטומטי)</option>
                {dayOptions.map((d) => (
                  <option key={d.ymd} value={d.ymd}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-[#6E855B] hover:bg-[#5D734C] disabled:opacity-45 text-white font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>הוסף ללו״ז</span>
            </button>
          </div>
        </form>

        {/* Prepared example sentences so testers feel instant parsing without a real LLM */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#7A8272]">אפשר לנסות בלחיצה:</span>
          {PREPARED_QUICK_ADD_EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => submitQuickAdd(example)}
              className="text-xs text-[#3A492E] bg-[#FAF7EF] hover:bg-[#EFE5D3] border border-[#E5DEC9] rounded-xl px-3 py-1.5 transition-colors text-right"
            >
              {example}
            </button>
          ))}
        </div>

        {/* Instant single-line confirmation with Undo & Edit (no form!) */}
        {confirmation && (
          <div className="mt-4 pt-3 border-t border-[#E5DEC9] flex flex-wrap items-center justify-between gap-3">
            {isEditingAdded ? (
              <div className="flex-1 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={editDraft}
                  onChange={(e) => setEditDraft(e.target.value)}
                  className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-[#FAF7EF] border border-[#DFCBB0] text-sm text-[#3A492E]"
                />
                <select
                  aria-label="שינוי יום למשימה"
                  value={editDayYmd}
                  onChange={(e) => setEditDayYmd(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-[#FAF7EF] border border-[#DFCBB0] text-xs text-[#3A492E] tabular-nums"
                >
                  <option value="auto">לפי הטקסט / ללא שיבוץ</option>
                  {dayOptions.map((d) => (
                    <option key={d.ymd} value={d.ymd}>
                      {d.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const nextTitle = editDraft.trim() || confirmation.title;
                    if (editDraft.trim()) {
                      onUpdateTaskTitle(confirmation.taskId, nextTitle);
                    }
                    onUpdateTaskDay(confirmation.taskId, editDayYmd);
                    setConfirmation({
                      ...confirmation,
                      title: nextTitle,
                      dayYmd: editDayYmd,
                      summaryHe:
                        editDayYmd !== 'auto'
                          ? `עודכן ל${formatDayLabel(editDayYmd)}`
                          : confirmation.summaryHe,
                    });
                    setIsEditingAdded(false);
                  }}
                  className="text-xs font-medium px-3 py-1.5 rounded-xl bg-[#6E855B] text-white"
                >
                  שמור
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm text-[#3A492E]">
                <Check className="w-4 h-4 text-[#6E855B] shrink-0" />
                <span>
                  <span className="font-medium">{confirmation.title}</span> — {confirmation.summaryHe}
                </span>
              </div>
            )}

            {!isEditingAdded && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingAdded(true)}
                  className="text-xs font-medium text-[#3A492E] hover:underline px-2 py-1"
                >
                  ערוך
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUndoTask(confirmation.taskId);
                    setConfirmation(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#6B7462] hover:text-[#3A492E] px-2 py-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>בטל</span>
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Main "Now" list (Strictly capped at 5 tasks) */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <div>
            <h2 className="text-xl font-display font-bold text-[#3A492E]">
              עכשיו · עד 5 משימות להיום
            </h2>
            <p className="text-sm text-[#6B7462] tabular-nums">
              נשארו לך כ-{freeMinutesToday} דקות פנויות היום · מוצגות {visibleNowTasks.length} מתוך{' '}
              {totalOpenCount} משימות פתוחות
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('timeline')}
            className="inline-flex items-center gap-1 text-sm font-medium text-[#6E855B] hover:text-[#3A492E] whitespace-nowrap"
          >
            <span>לציר הזמן של היום</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {visibleNowTasks.length === 0 ? (
          <div className="bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-8 text-center">
            <p className="font-display font-semibold text-[#3A492E] mb-1">
              היום נקי ורגוע
            </p>
            <p className="text-sm text-[#6B7462] mb-4">
              אין כרגע משימות דחופות ברשימה. אפשר להוסיף משימה למעלה או לבדוק את התצוגה הכללית.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('all')}
              className="px-4 py-2 rounded-xl bg-[#EFE5D3] text-sm font-medium text-[#3A492E]"
            >
              לכל המשימות
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleNowTasks.map((task) => {
              const isStudy = task.category === 'study';
              const nextStep = task.steps.find((s) => !s.done);
              const doneSteps = task.steps.filter((s) => s.done).length;
              const pace = isStudy ? profile.paceMultiplier.value.study : profile.paceMultiplier.value.personal;
              const displayMinutes = Math.round((nextStep ? nextStep.estimatedMinutes : task.estimatedMinutes ?? 25) * (isStudy && !nextStep ? pace : 1));

              return (
                <article
                  key={task.id}
                  className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                    isStudy
                      ? 'bg-[#BDD2E4]/35 border-[#BDD2E4]'
                      : 'bg-[#F0C9C2]/35 border-[#ECC4BB]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleTaskDone(task)}
                        aria-label={`סימון "${task.title}" כהושלם`}
                        className="mt-0.5 w-7 h-7 min-w-[28px] rounded-full border-2 border-[#6E855B] bg-[#FDFBF5] hover:bg-[#6E855B] hover:text-white text-transparent flex items-center justify-center transition-colors shrink-0"
                      >
                        <Check className="w-4 h-4" />
                      </button>

                      <div className="min-w-0">
                        <h3 className="text-base font-display font-semibold text-[#3A492E] leading-snug">
                          {task.title}
                        </h3>

                        {/* Unboxed clean metadata with typographic dots */}
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#55604C] tabular-nums">
                          <span>{isStudy ? 'לימודים' : task.category === 'social' ? 'חברתי' : 'אישי'}</span>
                          <span aria-hidden="true">·</span>
                          <span>{displayMinutes} דקות</span>
                          {task.dueAt && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>יעד {formatShortHeDate(task.dueAt)}</span>
                            </>
                          )}
                          {task.steps.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                {doneSteps}/{task.steps.length} צעדים
                              </span>
                            </>
                          )}
                        </div>

                        {nextStep && (
                          <div className="mt-2 text-sm text-[#3A492E] bg-[#FDFBF5]/75 rounded-xl px-3 py-1.5 inline-flex items-center gap-2">
                            <ListChecks className="w-4 h-4 text-[#6E855B] shrink-0" />
                            <span>
                              הצעד הבא: {nextStep.title} ({nextStep.estimatedMinutes} דק׳)
                            </span>
                          </div>
                        )}

                        {/* Small gentle tag when Moodle extended deadline past user date */}
                        {task.pendingSourceDueAt && (
                          <div className="mt-2 text-xs text-[#5C4B37]">
                            מועד המודל השתנה ל-{formatShortHeDate(task.pendingSourceDueAt)} · נשאר התאריך שלך (
                            {task.dueAt ? formatShortHeDate(task.dueAt) : ''})
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 sm:self-center">
                      <button
                        type="button"
                        onClick={() => onOpenBreakdown(task)}
                        className="min-h-[40px] px-3 py-2 rounded-xl bg-[#FDFBF5] hover:bg-[#EFE5D3] border border-[#E5DEC9] text-xs font-medium text-[#3A492E] whitespace-nowrap"
                      >
                        {task.steps.length > 0 ? 'צעדים' : 'פרק לצעדים'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartFocus(task)}
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-[#6E855B] hover:bg-[#5D734C] text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>התחל</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {totalOpenCount > MAX_NOW_TASKS && (
          <div className="mt-4 flex items-center justify-between bg-[#EFE5D3]/50 rounded-2xl px-4 py-3 text-sm text-[#5D6655]">
            <span>
              יש עוד {totalOpenCount - visibleNowTasks.length} משימות שממתינות בשקט בתצוגה הכללית כדי לא להעמיס על היום.
            </span>
            <button
              type="button"
              onClick={() => onNavigate('all')}
              className="font-medium text-[#3A492E] underline underline-offset-4 whitespace-nowrap mr-3"
            >
              לתצוגה כללית
            </button>
          </div>
        )}
      </section>

      {/* Screen 4: Brain Dump Modal */}
      {showBrainDump && (
        <div
          className="fixed inset-0 z-50 bg-[#3A492E]/30 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="brain-dump-title"
        >
          <div className="w-full max-w-xl bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 id="brain-dump-title" className="text-xl font-display font-bold text-[#3A492E]">
                  שפיכת מוח
                </h2>
                <p className="text-sm text-[#6B7462]">
                  מדביקים כמה שורות שיושבות בראש — וכל שורה הופכת למשימה נפרדת.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBrainDump(false)}
                aria-label="סגור"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-[#EFE5D3]"
              >
                <X className="w-5 h-5 text-[#3A492E]" />
              </button>
            </div>

            <textarea
              rows={5}
              value={brainDumpText}
              onChange={(e) => setBrainDumpText(e.target.value)}
              placeholder={'שורה לכל משימה...\nלמשל:\nלהחזיר ספר לספרייה\nלשלוח מייל למתרגלת'}
              className="w-full p-4 rounded-2xl bg-[#FAF7EF] border border-[#DFCBB0] text-[#3A492E] placeholder:text-[#8B9183] focus:outline-none focus:ring-2 focus:ring-[#6E855B] text-sm leading-relaxed"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBrainDumpText(SAMPLE_BRAIN_DUMP)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E855B] hover:text-[#3A492E] px-3 py-2 rounded-xl bg-[#FAF7EF] border border-[#E5DEC9]"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>מלא דוגמה מוכנה</span>
                </button>
                <select
                  aria-label="בחר יום לשפיכת מוח"
                  value={brainDumpDayYmd}
                  onChange={(e) => setBrainDumpDayYmd(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#FAF7EF] border border-[#E5DEC9] text-xs text-[#3A492E] tabular-nums"
                >
                  <option value="auto">שיבוץ חופשי (אוטומטי)</option>
                  {dayOptions.map((d) => (
                    <option key={d.ymd} value={d.ymd}>
                      הוסף ל{d.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#6B7462] tabular-nums">
                  {brainDumpText.split('\n').filter((l) => l.trim()).length} משימות זוהו
                </span>
                <button
                  type="button"
                  onClick={handleBrainDumpSubmit}
                  disabled={!brainDumpText.trim()}
                  className="px-5 py-2.5 rounded-xl bg-[#6E855B] hover:bg-[#5D734C] disabled:opacity-45 text-white text-sm font-medium"
                >
                  הוסף את כל המשימות
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
