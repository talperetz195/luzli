import React, { useState } from 'react';
import { Check, Plus, Sparkles, Trash2, X } from 'lucide-react';
import type { Task, TaskStep } from '../contracts/entities.ts';
import { generateBreakdownSteps } from '../utils/hebrewParser.ts';

interface TaskBreakdownModalProps {
  task: Task;
  onClose: () => void;
  onUpdateSteps: (taskId: string, steps: TaskStep[]) => void;
}

export function TaskBreakdownModal({ task, onClose, onUpdateSteps }: TaskBreakdownModalProps) {
  const [newStepTitle, setNewStepTitle] = useState('');
  const [newStepMinutes, setNewStepMinutes] = useState(20);

  const toggleStep = (stepId: string) => {
    const next = task.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s));
    onUpdateSteps(task.id, next);
  };

  const updateStepTitle = (stepId: string, title: string) => {
    const next = task.steps.map((s) => (s.id === stepId ? { ...s, title } : s));
    onUpdateSteps(task.id, next);
  };

  const updateStepMinutes = (stepId: string, mins: number) => {
    const clamped = Math.max(15, Math.min(45, mins));
    const next = task.steps.map((s) => (s.id === stepId ? { ...s, estimatedMinutes: clamped } : s));
    onUpdateSteps(task.id, next);
  };

  const deleteStep = (stepId: string) => {
    onUpdateSteps(
      task.id,
      task.steps.filter((s) => s.id !== stepId)
    );
  };

  const addStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepTitle.trim()) return;
    const step: TaskStep = {
      id: `step-${Date.now()}`,
      title: newStepTitle.trim(),
      estimatedMinutes: newStepMinutes,
      done: false,
      createdBy: 'user',
    };
    onUpdateSteps(task.id, [...task.steps, step]);
    setNewStepTitle('');
    setNewStepMinutes(20);
  };

  const handleAutoBreak = () => {
    const generated = generateBreakdownSteps(task);
    onUpdateSteps(task.id, generated);
  };

  const totalStepMinutes = task.steps.reduce((sum, s) => sum + s.estimatedMinutes, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3A492E]/30 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="breakdown-title"
    >
      <div className="w-full max-w-xl bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-6 max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#E5DEC9]">
          <div>
            <div className="text-xs text-[#6B7462] mb-1">פירוק לצעדים של 15–45 דקות</div>
            <h2 id="breakdown-title" className="text-xl font-display font-bold text-[#3A492E]">
              {task.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-[#EFE5D3]"
          >
            <X className="w-5 h-5 text-[#3A492E]" />
          </button>
        </div>

        <div className="py-4 overflow-y-auto space-y-3 flex-1">
          {task.steps.length === 0 ? (
            <div className="bg-[#FAF7EF] border border-[#E5DEC9] rounded-2xl p-6 text-center space-y-3">
              <p className="text-sm text-[#5D6655]">
                המשימה הזו עדיין לא מפורקת. אפשר לפרק אותה אוטומטית לצעדים קטנים של 15–45 דקות או להוסיף ידנית.
              </p>
              <button
                type="button"
                onClick={handleAutoBreak}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#6E855B] hover:bg-[#5D734C] text-white text-sm font-medium"
              >
                <Sparkles className="w-4 h-4" />
                <span>פרק לצעדים קטנים</span>
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-[#6B7462] px-1 tabular-nums">
                <span>
                  {task.steps.filter((s) => s.done).length} מתוך {task.steps.length} צעדים הושלמו
                </span>
                <span>סה״כ {totalStepMinutes} דקות</span>
              </div>

              {task.steps.map((step, index) => (
                <div
                  key={step.id}
                  className={`rounded-2xl border p-3 flex items-center gap-3 ${
                    step.done
                      ? 'bg-[#FAF7EF] border-[#E5DEC9] opacity-75'
                      : 'bg-[#BDD2E4]/25 border-[#BDD2E4]/70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    aria-label={`סימון צעד ${index + 1}`}
                    className={`w-6 h-6 min-w-[24px] rounded-full border-2 flex items-center justify-center transition-colors ${
                      step.done
                        ? 'bg-[#6E855B] border-[#6E855B] text-white'
                        : 'border-[#6E855B] bg-[#FDFBF5] text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>

                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) => updateStepTitle(step.id, e.target.value)}
                    aria-label={`שם צעד ${index + 1}`}
                    className={`flex-1 bg-transparent text-sm text-[#3A492E] focus:outline-none focus:bg-[#FDFBF5] rounded-lg px-2 py-1 ${
                      step.done ? 'line-through' : ''
                    }`}
                  />

                  <select
                    value={step.estimatedMinutes}
                    onChange={(e) => updateStepMinutes(step.id, Number(e.target.value))}
                    aria-label="משך צעד בדקות"
                    className="text-xs bg-[#FDFBF5] border border-[#E5DEC9] rounded-xl px-2 py-1.5 text-[#3A492E] tabular-nums"
                  >
                    {[15, 20, 25, 30, 35, 40, 45].map((m) => (
                      <option key={m} value={m}>
                        {m} דק׳
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => deleteStep(step.id)}
                    aria-label={`מחיקת צעד ${index + 1}`}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-[#7A8272] hover:text-[#5C2D26] hover:bg-[#F0C9C2]/40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Add new step form */}
        <form onSubmit={addStep} className="pt-4 border-t border-[#E5DEC9] flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={newStepTitle}
            onChange={(e) => setNewStepTitle(e.target.value)}
            placeholder="הוסף צעד משלך..."
            className="flex-1 px-3.5 py-2 rounded-xl bg-[#FAF7EF] border border-[#DFCBB0] text-sm text-[#3A492E] placeholder:text-[#8B9183]"
          />
          <div className="flex items-center gap-2">
            <select
              value={newStepMinutes}
              onChange={(e) => setNewStepMinutes(Number(e.target.value))}
              className="px-2.5 py-2 rounded-xl bg-[#FAF7EF] border border-[#DFCBB0] text-xs text-[#3A492E] tabular-nums"
            >
              {[15, 20, 30, 45].map((m) => (
                <option key={m} value={m}>
                  {m} דק׳
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!newStepTitle.trim()}
              className="px-4 py-2 rounded-xl bg-[#6E855B] hover:bg-[#5D734C] disabled:opacity-45 text-white text-xs font-medium inline-flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>הוסף</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
