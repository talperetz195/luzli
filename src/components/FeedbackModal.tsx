import React, { useEffect, useState } from 'react';
import { Check, Pause, Play, X } from 'lucide-react';
import type { Task, WorkMethodId } from '../contracts/entities.ts';

interface FocusSessionModalProps {
  task: Task;
  methodId: WorkMethodId;
  focusMinutes: number;
  onClose: () => void;
  onCompleteForFeedback: (task: Task, actualMinutes: number, completedStepId?: string) => void;
}

export function FocusSessionModal({
  task,
  methodId,
  focusMinutes,
  onClose,
  onCompleteForFeedback,
}: FocusSessionModalProps) {
  const targetSec = focusMinutes * 60;
  const [elapsedSec, setElapsedSec] = useState(0);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const displaySec = methodId === 'pomodoro' ? Math.max(0, targetSec - elapsedSec) : elapsedSec;
  const mins = Math.floor(displaySec / 60);
  const secs = displaySec % 60;
  const nextStep = task.steps.find((s) => !s.done);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3A492E]/35 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="focus-title"
    >
      <div className="w-full max-w-md bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-6 text-center space-y-5">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#6B7462]">
            {methodId === 'pomodoro' ? `פומודורו · ${focusMinutes} דקות` : 'Flowtime · בקצב שלך'}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור טיימר"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl hover:bg-[#EFE5D3]"
          >
            <X className="w-4 h-4 text-[#3A492E]" />
          </button>
        </div>

        <div>
          <h2 id="focus-title" className="text-xl font-display font-bold text-[#3A492E]">
            {task.title}
          </h2>
          {nextStep && (
            <p className="text-sm text-[#6B7462] mt-1">צעד נוכחי: {nextStep.title}</p>
          )}
        </div>

        <div className="py-4">
          <div className="inline-flex items-center justify-center w-40 h-40 rounded-full bg-[#FAF7EF] border-4 border-[#BDD2E4] text-4xl font-display font-bold text-[#3A492E] tabular-nums">
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </div>
          <p className="text-xs text-[#6B7462] mt-3">
            {methodId === 'pomodoro'
              ? 'כשמסיימים או עוצרים, נעבור לשאלת משוב מהירה.'
              : 'ב-Flowtime עוצרים להפסקה כשמרגישים שהריכוז יורד.'}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#EFE5D3] hover:bg-[#DFCBB0] text-[#3A492E] text-sm font-medium inline-flex items-center gap-2"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'השהיה' : 'המשך'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onCompleteForFeedback(task, Math.max(1, Math.round(elapsedSec / 60) || 15), nextStep?.id)
            }
            className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#6E855B] hover:bg-[#5D734C] text-white text-sm font-medium inline-flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>{nextStep ? 'סיימתי צעד זה' : 'סיימתי משימה זו'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface FeedbackModalProps {
  task: Task;
  completedStepTitle?: string;
  insightText: string;
  onRate: (rating: 'hard' | 'ok' | 'good') => void;
  onClose: () => void;
}

export function FeedbackModal({
  task,
  completedStepTitle,
  insightText,
  onRate,
  onClose,
}: FeedbackModalProps) {
  const [selected, setSelected] = useState<'hard' | 'ok' | 'good' | null>(null);

  const handleChoose = (rating: 'hard' | 'ok' | 'good') => {
    setSelected(rating);
    setTimeout(() => {
      onRate(rating);
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3A492E]/30 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-title"
    >
      <div className="w-full max-w-md bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-6 text-center space-y-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label="סגור"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl hover:bg-[#EFE5D3]"
          >
            <X className="w-4 h-4 text-[#3A492E]" />
          </button>
        </div>

        <div>
          <div className="text-xs text-[#6B7462] mb-1">
            {completedStepTitle
              ? `סיימת את הצעד "${completedStepTitle}" ב"${task.title}"`
              : `סיימת את "${task.title}"`}
          </div>
          <h2 id="feedback-title" className="text-2xl font-display font-bold text-[#3A492E]">
            איך היה?
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'hard' as const, emoji: '😫', label: 'כבד / מעייף' },
            { id: 'ok' as const, emoji: '😐', label: 'בסדר' },
            { id: 'good' as const, emoji: '😊', label: 'הלך מעולה' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleChoose(opt.id)}
              className={`py-4 px-2 rounded-2xl border transition-transform active:scale-[0.97] flex flex-col items-center gap-2 ${
                selected === opt.id
                  ? 'bg-[#6E855B] border-[#6E855B] text-white'
                  : 'bg-[#FAF7EF] border-[#E5DEC9] text-[#3A492E] hover:bg-[#EFE5D3]'
              }`}
            >
              <span className="text-3xl leading-none" aria-hidden="true">
                {opt.emoji}
              </span>
              <span className="text-xs font-medium">{opt.label}</span>
            </button>
          ))}
        </div>

        {/* Occasional gentle learned insight */}
        <div className="bg-[#BDD2E4]/35 border border-[#BDD2E4] rounded-2xl p-3.5 text-sm text-[#2A3D4D] text-right">
          {insightText}
        </div>
      </div>
    </div>
  );
}
