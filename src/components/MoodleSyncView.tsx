import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';
import type { Task } from '../contracts/entities.ts';
import { formatShortHeDate } from '../utils/hebrewParser.ts';

interface MoodleSyncViewProps {
  tasks: Task[];
  lastSyncAt: string;
  syncStatus: 'ok' | 'failed';
  onSyncSuccess: () => void;
  onSimulateSyncFailure: () => void;
  onSimulateEarlierDeadline: () => void;
}

export function MoodleSyncView({
  tasks,
  lastSyncAt,
  syncStatus,
  onSyncSuccess,
  onSimulateSyncFailure,
  onSimulateEarlierDeadline,
}: MoodleSyncViewProps) {
  const [syncing, setSyncing] = useState(false);

  const moodleTasks = tasks.filter((t) => t.origin === 'moodle');
  const extendedTask = moodleTasks.find((t) => t.pendingSourceDueAt && !t.sourceMovedEarlierAlert);
  const earlierAlertTask = moodleTasks.find((t) => t.sourceMovedEarlierAlert);
  const removedTask = moodleTasks.find((t) => t.removedFromSource);

  const handleRefresh = () => {
    setSyncing(true);
    setTimeout(() => {
      onSyncSuccess();
      setSyncing(false);
    }, 450);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-display font-bold text-[#3A492E]">חיבור למודל וסטטוס סנכרון</h2>
        <p className="text-sm text-[#6B7462]">
          סנכרון מטלות ומועדי הגשה מהאוניברסיטה — בלי לאבד אף שינוי שעשית בעצמך.
        </p>
      </div>

      {/* Main Sync Status Card */}
      <section className="bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                syncStatus === 'ok' ? 'bg-[#BDD2E4]/50 text-[#3A492E]' : 'bg-[#F0C9C2]/70 text-[#5C2D26]'
              }`}
            >
              {syncStatus === 'ok' ? (
                <CheckCircle2 className="w-5 h-5 text-[#6E855B]" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-[#7D3A31]" />
              )}
            </div>

            <div>
              <h3 className="font-display font-semibold text-[#3A492E]">
                {syncStatus === 'ok' ? 'מחובר למודל (אב-טיפוס)' : 'הסנכרון עם מודל נכשל זמנית'}
              </h3>
              <p className="text-sm text-[#5D6655] tabular-nums mt-0.5">
                {syncStatus === 'ok'
                  ? `עדכון אחרון: ${lastSyncAt} · ${moodleTasks.length} מטלות מסונכרנות`
                  : `העדכון האחרון שנשמר: ${lastSyncAt} · כל ${tasks.length} המשימות והשינויים שלך שמורים כרגיל.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={syncing}
            className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#6E855B] hover:bg-[#5D734C] text-white text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'מרענן...' : 'רענן עכשיו'}</span>
          </button>
        </div>

        {/* Clear non-destructive failure banner */}
        {syncStatus === 'failed' && (
          <div className="bg-[#F0C9C2]/45 border border-[#E2ABA2] rounded-2xl p-4 text-sm text-[#4E2822]">
            לא הצלחנו למשוך עדכונים חדשים ממודל כרגע (ייתכן עומס זמני באתר הקורס).
            שום מידע לא נמחק — המשימות, הצעדים והתאריכים שקבעת נשארים בדיוק כפי שהיו.
          </div>
        )}

        {/* Clear alert when Moodle moves a deadline EARLIER */}
        {earlierAlertTask && (
          <div className="bg-[#F0C9C2]/55 border border-[#DFA49A] rounded-2xl p-4 text-sm text-[#4E2822]">
            <div className="font-semibold mb-1">
              התראת עדכון ממודל: "{earlierAlertTask.title}" הוקדם
            </div>
            <p>
              המרצה הקדים/ה את ההגשה לתאריך {earlierAlertTask.dueAt ? formatShortHeDate(earlierAlertTask.dueAt) : ''} —
              לפני התאריך שקבעת קודם. התאריך עודכן אוטומטית כדי שלא יתפספס.
            </p>
          </div>
        )}

        {/* Prototype rule tester buttons */}
        <div className="pt-3 border-t border-[#E5DEC9] flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#7A8272]">בדיקת מצבי סנכרון (לאב-טיפוס):</span>
          <button
            type="button"
            onClick={onSimulateSyncFailure}
            className="text-xs px-3 py-1.5 rounded-xl bg-[#FAF7EF] hover:bg-[#EFE5D3] border border-[#E5DEC9] text-[#3A492E]"
          >
            הדמיית כשל סנכרון
          </button>
          <button
            type="button"
            onClick={onSimulateEarlierDeadline}
            className="text-xs px-3 py-1.5 rounded-xl bg-[#FAF7EF] hover:bg-[#EFE5D3] border border-[#E5DEC9] text-[#3A492E]"
          >
            הדמיית מודל שהקדים דדליין
          </button>
        </div>
      </section>

      {/* Special Moodle States Summary */}
      <section className="bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-[#3A492E]">
          <ShieldCheck className="w-5 h-5 text-[#6E855B]" />
          <h3 className="font-display font-semibold">איך Luzli שומרת על ההחלטות שלך מול מודל</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div className="bg-[#FAF7EF] border border-[#E5DEC9] rounded-2xl p-4">
            <div className="font-medium text-[#3A492E] mb-1">
              כשהמודל דוחה תאריך — התאריך שלך נשאר
            </div>
            <p className="text-xs text-[#5D6655] leading-relaxed">
              {extendedTask
                ? `למשל ב"${extendedTask.title}": בחרת להגיש ב-${formatShortHeDate(extendedTask.dueAt ?? '')}, ומודל דחה ל-${formatShortHeDate(extendedTask.pendingSourceDueAt ?? '')}. התאריך שלך נשמר ומופיע רק תג קטן.`
                : 'כשקובעים דדליין מוקדם יותר בעצמך ומודל מאריך את ההגשה, אנחנו שומרים על התאריך שלך ומציגים תג שקט.'}
            </p>
          </div>

          <div className="bg-[#FAF7EF] border border-[#E5DEC9] rounded-2xl p-4">
            <div className="font-medium text-[#3A492E] mb-1">
              מטלה שנמחקה במודל — מסומנת, לא נעלמת
            </div>
            <p className="text-xs text-[#5D6655] leading-relaxed">
              {removedTask
                ? `"${removedTask.title}" הוסרה במודל, אבל נשארה מסומנת ב'תצוגה כללית' כדי שאם כבר התחלת לעבוד עליה — לא ילך כלום לאיבוד.`
                : 'מטלות שמוסרות ממערכת הקורס מסומנות בתג ברור ונשמרות עד שתחליטו להעביר לארכיון.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
