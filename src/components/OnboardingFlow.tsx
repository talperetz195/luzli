import React, { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import type { OnboardingAnswers } from '../contracts/entities.ts';
import { LuzliLogo } from './LuzliLogo.tsx';

interface OnboardingFlowProps {
  initialAnswers: OnboardingAnswers;
  onComplete: (answers: OnboardingAnswers) => void;
  onSkipAll: () => void;
}

const QUESTIONS: {
  key: keyof OnboardingAnswers;
  title: string;
  subtitle: string;
  options: { value: string; label: string }[];
}[] = [
  {
    key: 'purpose',
    title: 'מה עיקר הלו"ז שלך בתקופה הזו?',
    subtitle: 'נתאים את המראה הראשי לפי מה שתבחרו — תמיד אפשר לשנות.',
    options: [
      { value: 'study', label: 'לימודים' },
      { value: 'study_work', label: 'לימודים ועבודה' },
      { value: 'work', label: 'עבודה' },
      { value: 'personal', label: 'אישי' },
    ],
  },
  {
    key: 'priority',
    title: 'מה הכי חשוב לך להשיג?',
    subtitle: 'זה יעזור לנו לסדר את העומס היומי בקצב שמתאים לך.',
    options: [
      { value: 'deadlines', label: 'לעמוד בזמנים' },
      { value: 'less_stress', label: 'פחות לחץ' },
      { value: 'balance', label: 'איזון' },
      { value: 'routine', label: 'שגרה' },
    ],
  },
  {
    key: 'difficulty',
    title: 'מה הקושי העיקרי שלך עם משימות?',
    subtitle: 'אנחנו שואלים על החוויה היומיומית כדי להציע צעדים נוחים יותר.',
    options: [
      { value: 'starting', label: 'להתחיל' },
      { value: 'estimating', label: 'להעריך זמן' },
      { value: 'remembering', label: 'לזכור' },
      { value: 'focusing', label: 'להתרכז' },
    ],
  },
  {
    key: 'peakTime',
    title: 'מתי בדרך כלל הכי נוח לך להתרכז?',
    subtitle: 'נשמור משימות מורכבות יותר לשעות שבהן יש לך יותר אנרגיה.',
    options: [
      { value: 'morning', label: 'בוקר' },
      { value: 'noon', label: 'צהריים' },
      { value: 'evening', label: 'ערב' },
      { value: 'varies', label: 'משתנה' },
    ],
  },
];

export function OnboardingFlow({ initialAnswers, onComplete, onSkipAll }: OnboardingFlowProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<OnboardingAnswers>(initialAnswers);

  const current = QUESTIONS[stepIndex];
  const currentValue = answers[current.key];
  const isLast = stepIndex === QUESTIONS.length - 1;

  const handleSelect = (val: string) => {
    const updated = { ...answers, [current.key]: val };
    setAnswers(updated);
    if (isLast) {
      onComplete(updated);
    } else {
      setStepIndex((i) => i + 1);
    }
  };

  const handleSkipStep = () => {
    if (isLast) {
      onComplete(answers);
    } else {
      setStepIndex((i) => i + 1);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7EF] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-6 sm:p-10">
        <div className="flex items-center justify-between mb-6">
          <LuzliLogo compact showTagline={false} />
          <button
            type="button"
            onClick={onSkipAll}
            className="text-sm text-[#6B7462] hover:text-[#3A492E] underline-offset-4 hover:underline px-3 py-2 rounded-lg whitespace-nowrap shrink-0"
          >
            דלג להדגמה של נוי
          </button>
        </div>

        {/* Gentle step indicator */}
        <div className="flex items-center gap-2 mb-6" aria-label={`שאלה ${stepIndex + 1} מתוך ${QUESTIONS.length}`}>
          {QUESTIONS.map((q, idx) => (
            <div
              key={q.key}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                idx <= stepIndex ? 'bg-[#6E855B]' : 'bg-[#E5DEC9]'
              }`}
            />
          ))}
        </div>

        <div className="text-xs text-[#6B7462] mb-2 tabular-nums">
          שאלה {stepIndex + 1} מתוך {QUESTIONS.length} · אפשר לדלג על כל שאלה
        </div>

        <h1 className="text-2xl font-display font-bold text-[#3A492E] leading-snug mb-2">
          {current.title}
        </h1>
        <p className="text-sm text-[#5D6655] mb-6 leading-relaxed">{current.subtitle}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
          {current.options.map((opt) => {
            const selected = currentValue === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelect(opt.value)}
                className={`min-h-[52px] px-4 py-3 rounded-2xl border text-right font-medium transition-colors flex items-center justify-between ${
                  selected
                    ? 'bg-[#6E855B] border-[#6E855B] text-white'
                    : 'bg-[#FAF7EF] border-[#E5DEC9] text-[#3A492E] hover:bg-[#EFE5D3]/70'
                }`}
              >
                <span>{opt.label}</span>
                {selected && <Check className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-[#E5DEC9]">
          <button
            type="button"
            onClick={() => (stepIndex > 0 ? setStepIndex((i) => i - 1) : onSkipAll())}
            className="text-sm text-[#6B7462] hover:text-[#3A492E] px-3 py-2 rounded-xl"
          >
            {stepIndex > 0 ? 'חזרה' : 'דלג על השאלון'}
          </button>

          <button
            type="button"
            onClick={handleSkipStep}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#3A492E] bg-[#EFE5D3] hover:bg-[#DFCBB0] px-4 py-2.5 rounded-xl transition-colors"
          >
            <span>{isLast ? 'סיום וכניסה ללוז' : 'דלג על השאלה'}</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
