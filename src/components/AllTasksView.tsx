import React, { useState } from 'react';
import { CalendarArrowUp, Check, ListChecks, Play } from 'lucide-react';
import type { Task } from '../contracts/entities.ts';
import { addDaysYmd, formatShortHeDate, formatWeekdayHe } from '../utils/hebrewParser.ts';

interface AllTasksViewProps {
  tasks: Task[];
  todayYmd: string;
  onMoveToTomorrow: (taskId: string) => void;
  onAcceptMoodleDue: (taskId: string) => void;
  onArchiveRemovedTask: (taskId: string) => void;
  onToggleDone: (task: Task) => void;
  onOpenBreakdown: (task: Task) => void;
  onStartFocus: (task: Task) => void;
}

type FilterTab = 'all' | 'study' | 'personal' | 'done';

export function AllTasksView({
  tasks,
  todayYmd,
  onMoveToTomorrow,
  onAcceptMoodleDue,
  onArchiveRemovedTask,
  onToggleDone,
  onOpenBreakdown,
  onStartFocus,
}: AllTasksViewProps) {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [movedToast, setMovedToast] = useState<string | null>(null);

  const visibleTasks = tasks.filter((t) => {
    if (t.status === 'archived') return false;
    if (filter === 'done') return t.status === 'done';
    if (t.status === 'done') return false;
    if (filter === 'study') return t.category === 'study';
    if (filter === 'personal') return t.category === 'personal' || t.category === 'social' || t.category === 'work';
    return true;
  });

  const handleMoveTomorrow = (task: Task) => {
    onMoveToTomorrow(task.id);
    const tomorrow = addDaysYmd(todayYmd, 1);
    setMovedToast(`"${task.title}" הועברה בשקט ל${formatWeekdayHe(tomorrow)} (${formatShortHeDate(tomorrow)})`);
    setTimeout(() => setMovedToast(null), 3500);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-display font-bold text-[#3A492E]">תצוגה כללית · כל המשימות</h2>
          <p className="text-sm text-[#6B7462]">
            מבט מסודר ורגוע על כל המשימות — בלי ערימות אדומות ובלי תחושת איחור.
          </p>
        </div>

        {/* Segmented Filter */}
        <div className="flex items-center gap-1 p-1 bg-[#EFE5D3]/70 rounded-2xl border border-[#E5DEC9] self-start">
          {[
            { id: 'all', label: 'פתוחות' },
            { id: 'study', label: 'לימודים' },
            { id: 'personal', label: 'אישי וחברתי' },
            { id: 'done', label: 'הושלמו' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as FilterTab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-[#FDFBF5] text-[#3A492E] shadow-xs'
                  : 'text-[#6B7462] hover:text-[#3A492E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {movedToast && (
        <div className="bg-[#EFE5D3] border border-[#DFCBB0] rounded-2xl px-4 py-2.5 text-sm text-[#3A492E]">
          {movedToast}
        </div>
      )}

      {visibleTasks.length === 0 ? (
        <div className="bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-8 text-center text-sm text-[#6B7462]">
          אין משימות בסינון הזה כרגע.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleTasks.map((task) => {
            const isStudy = task.category === 'study';
            const doneSteps = task.steps.filter((s) => s.done).length;
            const movedToTomorrow = task.scheduledDate && task.scheduledDate > todayYmd;

            return (
              <article
                key={task.id}
                className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                  task.removedFromSource
                    ? 'bg-[#EFE5D3]/50 border-[#DFCBB0]'
                    : task.status === 'done'
                    ? 'bg-[#FAF7EF] border-[#E5DEC9] opacity-80'
                    : isStudy
                    ? 'bg-[#BDD2E4]/25 border-[#BDD2E4]/80'
                    : 'bg-[#F0C9C2]/25 border-[#ECC4BB]/80'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleDone(task)}
                      aria-label={`סימון "${task.title}"`}
                      className={`mt-0.5 w-6 h-6 min-w-[24px] rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ${
                        task.status === 'done'
                          ? 'bg-[#6E855B] border-[#6E855B] text-white'
                          : 'border-[#6E855B] bg-[#FDFBF5] text-transparent hover:bg-[#6E855B]/15'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3
                          className={`text-base font-display font-semibold text-[#3A492E] ${
                            task.status === 'done' ? 'line-through opacity-70' : ''
                          }`}
                        >
                          {task.title}
                        </h3>

                        {/* Small Moodle tags per spec (NOT loud error alerts) */}
                        {task.removedFromSource && (
                          <span className="text-xs bg-[#DFCBB0]/70 text-[#4D3E2B] px-2 py-0.5 rounded-md">
                            הוסר במודל (שמור אצלך)
                          </span>
                        )}

                        {task.pendingSourceDueAt && !task.sourceMovedEarlierAlert && (
                          <span className="text-xs bg-[#EFE5D3] text-[#4D3E2B] px-2 py-0.5 rounded-md">
                            במודל נדחה ל-{formatShortHeDate(task.pendingSourceDueAt)} · נשאר התאריך שלך
                          </span>
                        )}

                        {task.sourceMovedEarlierAlert && (
                          <span className="text-xs bg-[#F0C9C2] text-[#5C2D26] px-2 py-0.5 rounded-md font-medium">
                            התראת מודל: הדדליין הוקדם ל-{task.dueAt ? formatShortHeDate(task.dueAt) : ''}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#55604C] tabular-nums">
                        <span>{task.origin === 'moodle' ? 'מודל' : task.origin === 'brain_dump' ? 'שפיכת מוח' : 'הוספה מהירה'}</span>
                        {task.estimatedMinutes && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{task.estimatedMinutes} דקות</span>
                          </>
                        )}
                        {task.dueAt && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>יעד {formatShortHeDate(task.dueAt)}</span>
                          </>
                        )}
                        {movedToTomorrow && task.scheduledDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>מתוכנן ל{formatWeekdayHe(task.scheduledDate)}</span>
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

                      {/* Optional secondary actions for special Moodle states */}
                      {task.pendingSourceDueAt && (
                        <div className="mt-2">
                          <button
                            type="button"
                            onClick={() => onAcceptMoodleDue(task.id)}
                            className="text-xs font-medium text-[#6E855B] hover:underline"
                          >
                            לעדכן לתאריך של מודל ({formatShortHeDate(task.pendingSourceDueAt)})
                          </button>
                        </div>
                      )}

                      {task.removedFromSource && (
                        <div className="mt-2">
                          <button
                            type="button"
                            onClick={() => onArchiveRemovedTask(task.id)}
                            className="text-xs font-medium text-[#5D6655] hover:text-[#3A492E] underline underline-offset-2"
                          >
                            להעביר לארכיון (לא למחוק לצמיתות)
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {task.status === 'open' && !task.removedFromSource && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveTomorrow(task)}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FDFBF5] hover:bg-[#EFE5D3] border border-[#E5DEC9] text-xs font-medium text-[#3A492E] inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <CalendarArrowUp className="w-3.5 h-3.5 text-[#6E855B]" />
                        <span>העבר למחר</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenBreakdown(task)}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FDFBF5] hover:bg-[#EFE5D3] border border-[#E5DEC9] text-xs font-medium text-[#3A492E] inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <ListChecks className="w-3.5 h-3.5 text-[#6E855B]" />
                        <span>צעדים</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartFocus(task)}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#6E855B] hover:bg-[#5D734C] text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>התחל</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
