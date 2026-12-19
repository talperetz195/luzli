import React, { useState } from 'react';
import { Bell, Coffee, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import type { ProtectedTime, UserProfile, WorkMethodId } from '../contracts/entities.ts';
import { MAX_REMINDERS_PER_DAY } from '../contracts/policies.ts';
import { minutesToHHMM } from '../utils/hebrewParser.ts';

interface SettingsViewProps {
  profile: UserProfile;
  revertedLearnedKeys: string[];
  onChangeMethod: (method: WorkMethodId) => void;
  onChangeRemindersMax: (count: number) => void;
  onChangeQuietHours: (startMin: number, endMin: number) => void;
  onAddProtectedTime: (pt: ProtectedTime) => void;
  onRemoveProtectedTime: (id: string) => void;
  onRevertLearned: (key: 'peakHours' | 'paceMultiplier' | 'dailyLoadRatio') => void;
}

const WEEKDAY_NAMES = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export function SettingsView({
  profile,
  revertedLearnedKeys,
  onChangeMethod,
  onChangeRemindersMax,
  onChangeQuietHours,
  onAddProtectedTime,
  onRemoveProtectedTime,
  onRevertLearned,
}: SettingsViewProps) {
  const [dismissMethodHint, setDismissMethodHint] = useState(false);
  const [newPtLabel, setNewPtLabel] = useState('');
  const [newPtDay, setNewPtDay] = useState(4);

  const handleAddProtected = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPtLabel.trim()) return;
    onAddProtectedTime({
      id: `pt-${Date.now()}`,
      labelHe: newPtLabel.trim(),
      kind: 'rest',
      weekday: newPtDay,
      startMinute: 18 * 60,
      endMinute: 22 * 60,
      source: 'user',
    });
    setNewPtLabel('');
  };

  const learnedItems: {
    key: 'peakHours' | 'paceMultiplier' | 'dailyLoadRatio';
    title: string;
    detail: string;
    isReverted: boolean;
  }[] = [
    {
      key: 'peakHours',
      title: 'שעות השיא שלך הן בבוקר (09:00–12:00)',
      detail: 'מתוך משוב והשלמת משימות, משימות מורכבות משובצות לבוקר.',
      isReverted: revertedLearnedKeys.includes('peakHours'),
    },
    {
      key: 'paceMultiplier',
      title: 'קצב לימודים מותאם (×1.3)',
      detail: 'משימות לימודים לוקחות בממוצע מעט יותר מהזמן הגולמי — מוסיפים מרווח אוטומטי כדי להפחית לחץ.',
      isReverted: revertedLearnedKeys.includes('paceMultiplier'),
    },
    {
      key: 'dailyLoadRatio',
      title: 'עומס יומי רגוע (עד 70% מהזמן הפנוי)',
      detail: 'בעקבות המשוב השבועי שלך ("היה קצת יותר מדי"), שומרים 30% מהיום פנוי להפתעות.',
      isReverted: revertedLearnedKeys.includes('dailyLoadRatio'),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-display font-bold text-[#3A492E]">הגדרות ושיטה</h2>
        <p className="text-sm text-[#6B7462]">
          כל מה שלוזלי למדה עלייך גלוי כאן, ואפשר לשנות או לבטל בלחיצה אחת.
        </p>
      </div>

      {/* Work Method: Pomodoro vs Flowtime + gentle switch suggestion */}
      <section className="bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-5 sm:p-6 space-y-4">
        <h3 className="font-display font-semibold text-[#3A492E]">שיטת עבודה</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              id: 'pomodoro' as const,
              title: 'פומודורו',
              desc: '25 דקות ריכוז רגוע · 5 דקות הפסקה',
            },
            {
              id: 'flowtime' as const,
              title: 'Flowtime',
              desc: 'עובדים בזרימה טבעית · הפסקה כשמרגישים צורך',
            },
          ].map((m) => {
            const active = profile.methodId.value === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeMethod(m.id)}
                className={`p-4 rounded-2xl border text-right transition-colors ${
                  active
                    ? 'bg-[#6E855B] border-[#6E855B] text-white'
                    : 'bg-[#FAF7EF] border-[#E5DEC9] text-[#3A492E] hover:bg-[#EFE5D3]'
                }`}
              >
                <div className="font-display font-semibold">{m.title}</div>
                <div className={`text-xs mt-1 ${active ? 'text-white/90' : 'text-[#6B7462]'}`}>
                  {m.desc}
                </div>
              </button>
            );
          })}
        </div>

        {/* Gentle suggestion to try Flowtime based on Noy's interrupted event */}
        {profile.methodId.value === 'pomodoro' && !dismissMethodHint && (
          <div className="bg-[#BDD2E4]/35 border border-[#BDD2E4] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-sm text-[#2A3D4D]">
              <span className="font-medium">הצעה עדינה: </span>
              שמנו לב שהיו עצירות קצרות אחרי 8–10 דקות. רוצה לנסות את Flowtime לשבוע הקרוב?
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onChangeMethod('flowtime')}
                className="px-3.5 py-1.5 rounded-xl bg-[#6E855B] text-white text-xs font-medium"
              >
                נסה Flowtime
              </button>
              <button
                type="button"
                onClick={() => setDismissMethodHint(true)}
                className="px-3 py-1.5 rounded-xl text-xs text-[#4B6378] hover:underline"
              >
                הישאר בפומודורו
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Reminders: strictly 0 to 3 per day + quiet hours */}
      <section className="bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#6E855B]" />
          <h3 className="font-display font-semibold text-[#3A492E]">תזכורות ושעות שקט</h3>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[#3A492E]">כמה תזכורות ביום לכל היותר</div>
            <div className="text-xs text-[#6B7462]">בין 0 ל-{MAX_REMINDERS_PER_DAY} תזכורות עדינות ביום (ברירת מחדל: 3)</div>
          </div>

          <div className="flex items-center gap-1.5 bg-[#FAF7EF] border border-[#E5DEC9] p-1 rounded-2xl self-start">
            {[0, 1, 2, 3].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => onChangeRemindersMax(num)}
                className={`w-10 h-10 rounded-xl text-sm font-semibold tabular-nums transition-colors ${
                  profile.reminders.value.maxPerDay === num
                    ? 'bg-[#6E855B] text-white'
                    : 'text-[#3A492E] hover:bg-[#EFE5D3]'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-[#E5DEC9] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium text-[#3A492E]">שעות שקט (ללא תזכורות)</div>
            <div className="text-xs text-[#6B7462] tabular-nums">
              כרגע: {minutesToHHMM(profile.reminders.value.quietStartMinute)} עד{' '}
              {minutesToHHMM(profile.reminders.value.quietEndMinute)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {[
              { label: '21:30–08:00', s: 21 * 60 + 30, e: 8 * 60 },
              { label: '22:30–09:00', s: 22 * 60 + 30, e: 9 * 60 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChangeQuietHours(preset.s, preset.e)}
                className={`px-3 py-1.5 rounded-xl text-xs tabular-nums border ${
                  profile.reminders.value.quietStartMinute === preset.s
                    ? 'bg-[#EFE5D3] border-[#DFCBB0] font-medium text-[#3A492E]'
                    : 'bg-[#FAF7EF] border-[#E5DEC9] text-[#6B7462]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Protected Times */}
      <section className="bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Coffee className="w-4 h-4 text-[#6E855B]" />
          <h3 className="font-display font-semibold text-[#3A492E]">זמנים מוגנים (מנוחה וחברים)</h3>
        </div>

        {profile.protectedTimes.length === 0 ? (
          <p className="text-sm text-[#6B7462]">
            כרגע אין זמנים מוגנים מוגדרים — תופיע על כך תזכורת עדינה במסך ״עכשיו״.
          </p>
        ) : (
          <div className="space-y-2">
            {profile.protectedTimes.map((pt) => (
              <div
                key={pt.id}
                className="flex items-center justify-between bg-[#F0C9C2]/30 border border-[#ECC4BB] rounded-2xl px-4 py-2.5"
              >
                <div>
                  <span className="text-sm font-medium text-[#3A492E]">{pt.labelHe}</span>
                  <span className="text-xs text-[#6B7462] mr-2 tabular-nums">
                    יום {WEEKDAY_NAMES[pt.weekday]} · {minutesToHHMM(pt.startMinute)}–
                    {minutesToHHMM(pt.endMinute)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveProtectedTime(pt.id)}
                  aria-label={`הסר ${pt.labelHe}`}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-[#6B423B] hover:bg-[#F0C9C2]/60"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleAddProtected} className="flex flex-wrap gap-2 pt-2">
          <input
            type="text"
            value={newPtLabel}
            onChange={(e) => setNewPtLabel(e.target.value)}
            placeholder="למשל: אימון / זמן משפחה"
            className="flex-1 min-w-[160px] px-3.5 py-2 rounded-xl bg-[#FAF7EF] border border-[#DFCBB0] text-sm text-[#3A492E]"
          />
          <select
            value={newPtDay}
            onChange={(e) => setNewPtDay(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-[#FAF7EF] border border-[#DFCBB0] text-xs text-[#3A492E]"
          >
            {WEEKDAY_NAMES.map((name, idx) => (
              <option key={name} value={idx}>
                יום {name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={!newPtLabel.trim()}
            className="px-4 py-2 rounded-xl bg-[#6E855B] hover:bg-[#5D734C] disabled:opacity-45 text-white text-xs font-medium inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span>הוסף זמן מוגן</span>
          </button>
        </form>
      </section>

      {/* "What I learned about you" with Undo */}
      <section className="bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#6E855B]" />
          <h3 className="font-display font-semibold text-[#3A492E]">מה למדתי עלייך</h3>
        </div>
        <p className="text-xs text-[#6B7462]">
          דברים שהאפליקציה התאימה בעצמה לפי ההתנהגות שלך. מה שקבעת בעצמך (כמו תאריכים אישיים וזמן מנוחה) לעולם לא משתנה בלי לשאול.
        </p>

        <div className="space-y-3">
          {learnedItems.map((item) => (
            <div
              key={item.key}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FAF7EF] border border-[#E5DEC9] rounded-2xl p-4"
            >
              <div>
                <div className={`text-sm font-medium text-[#3A492E] ${item.isReverted ? 'line-through opacity-60' : ''}`}>
                  {item.title}
                </div>
                <div className="text-xs text-[#6B7462] mt-0.5">
                  {item.isReverted ? 'בוטל — חזר לברירת המחדל הרגילה' : item.detail}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onRevertLearned(item.key)}
                className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#FDFBF5] hover:bg-[#EFE5D3] border border-[#E5DEC9] text-xs font-medium text-[#3A492E] inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-center"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{item.isReverted ? 'החזר התאמה' : 'בטל שינוי'}</span>
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
