/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Home,
  ListTodo,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  BehaviorEvent,
  OnboardingAnswers,
  ProtectedTime,
  Task,
  TaskStep,
  UserProfile,
  WorkMethodId,
} from './contracts/entities.ts';
import {
  studentBehavior,
  studentCalendar,
  studentProfile,
  studentTasks,
} from './contracts/fixtures/student.ts';
import { MAX_REMINDERS_PER_DAY } from './contracts/policies.ts';
import {
  addDaysYmd,
  buildDailyTimeline,
  DEMO_NOW_MINUTES,
  FIXTURE_MONDAY_YMD,
  formatShortHeDate,
  formatWeekdayHe,
  getLiveIsraelNow,
  getNowTasks,
} from './utils/hebrewParser.ts';
import { DailyBalanceRing, LuzliLogo, LuzliMark } from './components/LuzliLogo.tsx';
import { OnboardingFlow } from './components/OnboardingFlow.tsx';
import { NowView } from './components/NowView.tsx';
import { TimelineView } from './components/TimelineView.tsx';
import { AllTasksView } from './components/AllTasksView.tsx';
import { TaskBreakdownModal } from './components/TaskBreakdownModal.tsx';
import { MoodleSyncView } from './components/MoodleSyncView.tsx';
import { FeedbackModal, FocusSessionModal } from './components/FeedbackModal.tsx';
import { SettingsView } from './components/SettingsView.tsx';

type NavTab = 'now' | 'timeline' | 'all' | 'moodle' | 'settings';

const STORAGE_KEY = 'luzli_prototype_state_v1';

interface PersistedState {
  hasCompletedOnboarding: boolean;
  tasks: Task[];
  profile: UserProfile;
  behavior: BehaviorEvent[];
  revertedLearnedKeys: string[];
  lastSyncAt: string;
  syncStatus: 'ok' | 'failed';
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      return {
        ...parsed,
        tasks: parsed.tasks.map((t) =>
          t.status === 'open' && t.steps.length > 0 && t.steps.every((s) => s.done)
            ? { ...t, status: 'done' }
            : t
        ),
      };
    }
  } catch {
    // Ignore storage errors
  }
  return {
    hasCompletedOnboarding: false,
    tasks: studentTasks,
    profile: studentProfile,
    behavior: studentBehavior,
    revertedLearnedKeys: [],
    lastSyncAt: 'יום שני, 14.12 ב-08:45',
    syncStatus: 'ok',
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(initial.hasCompletedOnboarding);
  const [tasks, setTasks] = useState<Task[]>(initial.tasks);
  const [profile, setProfile] = useState<UserProfile>(initial.profile);
  const [behavior, setBehavior] = useState<BehaviorEvent[]>(initial.behavior);
  const [revertedLearnedKeys, setRevertedLearnedKeys] = useState<string[]>(initial.revertedLearnedKeys);
  const [lastSyncAt, setLastSyncAt] = useState(initial.lastSyncAt);
  const [syncStatus, setSyncStatus] = useState<'ok' | 'failed'>(initial.syncStatus);

  const [activeTab, setActiveTab] = useState<NavTab>('now');
  const [clockMode, setClockMode] = useState<'live' | 'fixture'>('live');
  const [liveNow, setLiveNow] = useState(() => getLiveIsraelNow());
  const [returningAfterBreak, setReturningAfterBreak] = useState(false);
  const [showDemoDrawer, setShowDemoDrawer] = useState(false);

  const [breakdownTaskId, setBreakdownTaskId] = useState<string | null>(null);
  const [focusTaskId, setFocusTaskId] = useState<string | null>(null);
  const [feedbackState, setFeedbackState] = useState<{ task: Task; completedStepTitle?: string } | null>(null);

  useEffect(() => {
    const syncClock = () => setLiveNow(getLiveIsraelNow());
    const interval = setInterval(syncClock, 30000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') syncClock();
    };
    window.addEventListener('focus', syncClock);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', syncClock);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const todayYmd = clockMode === 'live' ? liveNow.ymd : FIXTURE_MONDAY_YMD;
  const nowMinutes = clockMode === 'live' ? liveNow.minutes : DEMO_NOW_MINUTES;
  const nowHhmm = clockMode === 'live' ? liveNow.hhmm : '09:00';

  useEffect(() => {
    try {
      const payload: PersistedState = {
        hasCompletedOnboarding,
        tasks,
        profile,
        behavior,
        revertedLearnedKeys,
        lastSyncAt,
        syncStatus,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [hasCompletedOnboarding, tasks, profile, behavior, revertedLearnedKeys, lastSyncAt, syncStatus]);

  const nowTasks = useMemo(() => getNowTasks(tasks, todayYmd), [tasks, todayYmd]);
  const totalOpenCount = useMemo(
    () => tasks.filter((t) => t.status === 'open' && !t.removedFromSource).length,
    [tasks]
  );
  const doneCount = useMemo(() => tasks.filter((t) => t.status === 'done').length, [tasks]);
  const { freeMinutesLeft } = useMemo(
    () => buildDailyTimeline(todayYmd, tasks, studentCalendar, profile, todayYmd, nowMinutes),
    [tasks, profile, todayYmd, nowMinutes]
  );

  const breakdownTask = useMemo(
    () => tasks.find((t) => t.id === breakdownTaskId) ?? null,
    [tasks, breakdownTaskId]
  );

  const focusTask = useMemo(
    () => tasks.find((t) => t.id === focusTaskId) ?? null,
    [tasks, focusTaskId]
  );

  const insightText = useMemo(() => {
    const ratingCount = behavior.filter((b) => b.type === 'task_feedback').length;
    if (ratingCount % 2 === 1) {
      return 'שמתי לב שהכי נוח לך ללמוד בין 10:00 ל-12:00 — משאירה משימות מורכבות לשעות האלה.';
    }
    return 'משימות לימודים לוקחות בדרך כלל קצת יותר זמן מהמתוכנן, אז הלו״ז שומר לך מרווח נשימה.';
  }, [behavior]);

  // Handlers
  const handleCompleteOnboarding = (answers: OnboardingAnswers) => {
    setProfile((prev) => ({
      ...prev,
      onboarding: answers,
      homeEmphasis: {
        value: answers.priority ?? prev.homeEmphasis.value,
        source: 'onboarding',
        updatedAt: new Date().toISOString(),
      },
    }));
    setHasCompletedOnboarding(true);
    setActiveTab('now');
  };

  const handleQuickAddTask = (task: Task) => {
    setTasks((prev) => [task, ...prev]);
  };

  const handleBrainDumpTasks = (created: Task[]) => {
    setTasks((prev) => [...created, ...prev]);
  };

  const handleUndoTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleUpdateTaskTitle = (taskId: string, newTitle: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, title: newTitle, editedFields: [...new Set([...t.editedFields, 'title'])] } : t
      )
    );
  };

  const handleUpdateTaskDay = (taskId: string, dayYmd: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              scheduledDate: dayYmd === 'auto' ? undefined : dayYmd,
              dueAt: dayYmd === 'auto' ? t.dueAt : `${dayYmd}T19:59:00Z`,
              editedFields: [...new Set([...t.editedFields, 'dueAt'])],
            }
          : t
      )
    );
  };

  const handleToggleTaskDone = (task: Task) => {
    const nextStatus = task.status === 'done' ? 'open' : 'done';
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)));
    if (nextStatus === 'done') {
      setFeedbackState({ task });
    }
  };

  const handleUpdateSteps = (taskId: string, steps: TaskStep[]) => {
    const currentTask = tasks.find((t) => t.id === taskId);
    const allStepsDone = steps.length > 0 && steps.every((s) => s.done);
    const transitionedToDone = Boolean(currentTask && currentTask.status === 'open' && allStepsDone);

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const nextStatus =
          steps.length > 0 ? (allStepsDone ? 'done' : t.status === 'done' ? 'open' : t.status) : t.status;
        return { ...t, steps, status: nextStatus, updatedAt: new Date().toISOString() };
      })
    );

    if (transitionedToDone && currentTask) {
      setBreakdownTaskId(null);
      setFeedbackState({ task: { ...currentTask, steps, status: 'done' } });
    }
  };

  const handleMoveToTomorrow = (taskId: string) => {
    const tomorrow = addDaysYmd(todayYmd, 1);
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, scheduledDate: tomorrow } : t))
    );
  };

  const handleAcceptMoodleDue = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId && t.pendingSourceDueAt
          ? { ...t, dueAt: t.pendingSourceDueAt, pendingSourceDueAt: undefined }
          : t
      )
    );
  };

  const handleArchiveRemovedTask = (taskId: string) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: 'archived' } : t)));
  };

  const handleSyncSuccess = () => {
    setSyncStatus('ok');
    setLastSyncAt('היום (14.12) ב-09:02');
  };

  const handleSimulateSyncFailure = () => {
    setSyncStatus('failed');
  };

  const handleSimulateEarlierDeadline = () => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === 'task-writing-sources'
          ? {
              ...t,
              dueAt: '2026-12-16T10:00:00Z',
              sourceDueAt: '2026-12-16T10:00:00Z',
              sourceMovedEarlierAlert: true,
            }
          : t
      )
    );
    setSyncStatus('ok');
    setLastSyncAt('היום (14.12) ב-09:03');
  };

  const handleCompleteFocusForFeedback = (
    task: Task,
    actualMinutes: number,
    completedStepId?: string
  ) => {
    setFocusTaskId(null);

    let completedStepTitle: string | undefined;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== task.id) return t;
        if (completedStepId && t.steps.length > 0) {
          const updatedSteps = t.steps.map((s) => {
            if (s.id === completedStepId) {
              completedStepTitle = s.title;
              return { ...s, done: true };
            }
            return s;
          });
          const allDone = updatedSteps.every((s) => s.done);
          return {
            ...t,
            steps: updatedSteps,
            status: allDone ? 'done' : t.status,
            updatedAt: new Date().toISOString(),
          };
        }
        return {
          ...t,
          status: 'done',
          updatedAt: new Date().toISOString(),
        };
      })
    );

    const matchedStep = completedStepId
      ? task.steps.find((s) => s.id === completedStepId)?.title
      : undefined;

    setBehavior((prev) => [
      ...prev,
      {
        id: `be-${Date.now()}`,
        type: 'completed',
        at: new Date().toISOString(),
        taskId: task.id,
        plannedMinutes: task.estimatedMinutes ?? 25,
        actualMinutes,
      },
    ]);
    setFeedbackState({ task, completedStepTitle: matchedStep ?? completedStepTitle });
  };

  const handleRateFeedback = (rating: 'hard' | 'ok' | 'good') => {
    if (feedbackState) {
      setBehavior((prev) => [
        ...prev,
        {
          id: `be-fb-${Date.now()}`,
          type: 'task_feedback',
          at: new Date().toISOString(),
          taskId: feedbackState.task.id,
          rating,
        },
      ]);
    }
    setFeedbackState(null);
  };

  const handleChangeMethod = (method: WorkMethodId) => {
    setProfile((prev) => ({
      ...prev,
      methodId: { value: method, source: 'user', updatedAt: new Date().toISOString() },
    }));
  };

  const handleChangeRemindersMax = (count: number) => {
    const safeCount = Math.max(0, Math.min(MAX_REMINDERS_PER_DAY, count));
    setProfile((prev) => ({
      ...prev,
      reminders: {
        ...prev.reminders,
        value: { ...prev.reminders.value, maxPerDay: safeCount },
        source: 'user',
      },
    }));
  };

  const handleChangeQuietHours = (startMin: number, endMin: number) => {
    setProfile((prev) => ({
      ...prev,
      reminders: {
        ...prev.reminders,
        value: { ...prev.reminders.value, quietStartMinute: startMin, quietEndMinute: endMin },
        source: 'user',
      },
    }));
  };

  const handleAddProtectedTime = (pt: ProtectedTime) => {
    setProfile((prev) => ({
      ...prev,
      protectedTimes: [...prev.protectedTimes, pt],
    }));
  };

  const handleRemoveProtectedTime = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      protectedTimes: prev.protectedTimes.filter((p) => p.id !== id),
    }));
  };

  const handleRevertLearned = (key: 'peakHours' | 'paceMultiplier' | 'dailyLoadRatio') => {
    const isCurrentlyReverted = revertedLearnedKeys.includes(key);
    const nextKeys = isCurrentlyReverted
      ? revertedLearnedKeys.filter((k) => k !== key)
      : [...revertedLearnedKeys, key];
    setRevertedLearnedKeys(nextKeys);

    setProfile((prev) => {
      if (key === 'paceMultiplier') {
        return {
          ...prev,
          paceMultiplier: {
            value: isCurrentlyReverted ? { study: 1.3, personal: 1 } : { study: 1, personal: 1 },
            source: isCurrentlyReverted ? 'learned' : 'user',
            updatedAt: new Date().toISOString(),
          },
        };
      }
      if (key === 'dailyLoadRatio') {
        return {
          ...prev,
          dailyLoadRatio: {
            value: isCurrentlyReverted ? 0.7 : 0.9,
            source: isCurrentlyReverted ? 'learned' : 'user',
            updatedAt: new Date().toISOString(),
          },
        };
      }
      return prev;
    });
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setTasks(studentTasks);
    setProfile(studentProfile);
    setBehavior(studentBehavior);
    setRevertedLearnedKeys([]);
    setLastSyncAt('יום שני, 14.12 ב-08:45');
    setSyncStatus('ok');
    setReturningAfterBreak(false);
    setActiveTab('now');
    setShowDemoDrawer(false);
  };

  if (!hasCompletedOnboarding) {
    return (
      <OnboardingFlow
        initialAnswers={profile.onboarding}
        onComplete={handleCompleteOnboarding}
        onSkipAll={() => {
          setHasCompletedOnboarding(true);
          setActiveTab('now');
        }}
      />
    );
  }

  const navItems: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'now', label: 'עכשיו', icon: Home },
    { id: 'timeline', label: 'ציר היום', icon: Clock },
    { id: 'all', label: 'כל המשימות', icon: ListTodo },
    { id: 'moodle', label: 'מודל', icon: RefreshCw },
    { id: 'settings', label: 'הגדרות', icon: Settings },
  ];

  const completedRatio = tasks.length > 0 ? Math.max(0.15, doneCount / tasks.length) : 0.2;

  return (
    <div className="min-h-screen bg-[#FAF7EF] text-[#3A492E] flex flex-col lg:flex-row">
      {/* Desktop RTL Right Sidebar (matching Image 2) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#EFE4D0] border-l border-[#DFCBB0] p-4 justify-between">
        <div className="space-y-6">
          {/* Top Brand Cream Card */}
          <div className="bg-[#FAF7EF] border border-[#E5DEC9] rounded-3xl py-5 px-4">
            <LuzliLogo compact />
          </div>

          {/* Nav Links */}
          <nav className="space-y-2" aria-label="ניווט ראשי">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full min-h-[46px] px-4 py-2.5 rounded-full flex items-center gap-3 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#6E855B] text-white'
                      : 'text-[#3A492E] hover:bg-[#DFCBB0]/50'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Prototype Tester Controls (quiet footer section) */}
        <div className="pt-4 border-t border-[#DFCBB0] space-y-2">
          <button
            type="button"
            onClick={() => setShowDemoDrawer((v) => !v)}
            className="w-full px-3 py-2 rounded-2xl text-xs font-medium text-[#5D6655] hover:bg-[#DFCBB0]/50 flex items-center justify-between"
          >
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>בדיקת תרחישים (דמו)</span>
            </span>
          </button>

          {showDemoDrawer && (
            <div className="bg-[#FAF7EF] border border-[#E5DEC9] rounded-2xl p-3 space-y-1.5 text-xs">
              <button
                type="button"
                onClick={() => setClockMode((m) => (m === 'live' ? 'fixture' : 'live'))}
                className="w-full text-right px-2.5 py-1.5 rounded-xl hover:bg-[#EFE5D3] text-[#3A492E]"
              >
                {clockMode === 'live'
                  ? 'עבור לזמן הדמו (שני 14.12)'
                  : 'חזור לתאריך חי (היום)'}
              </button>
              <button
                type="button"
                onClick={() => setHasCompletedOnboarding(false)}
                className="w-full text-right px-2.5 py-1.5 rounded-xl hover:bg-[#EFE5D3] text-[#3A492E]"
              >
                הפעל שאלות פתיחה מחדש
              </button>
              <button
                type="button"
                onClick={() => {
                  setReturningAfterBreak((v) => !v);
                  setActiveTab('now');
                }}
                className="w-full text-right px-2.5 py-1.5 rounded-xl hover:bg-[#EFE5D3] text-[#3A492E]"
              >
                {returningAfterBreak ? 'הסתר "ברוכה השבה"' : 'הצג "חזרה אחרי הפסקה"'}
              </button>
              <button
                type="button"
                onClick={() => setFeedbackState({ task: tasks[0] })}
                className="w-full text-right px-2.5 py-1.5 rounded-xl hover:bg-[#EFE5D3] text-[#3A492E]"
              >
                דמו משוב ״איך היה?״
              </button>
              <button
                type="button"
                onClick={handleResetDemo}
                className="w-full text-right px-2.5 py-1.5 rounded-xl hover:bg-[#F0C9C2]/50 text-[#5C3A34] inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>איפוס לנתוני נוי</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Sticky Top Header (Compact <= 56px, matches Image 3) */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#FAF7EF]/95 backdrop-blur-sm border-b border-[#E5DEC9] px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LuzliMark size={30} />
          <span className="font-display font-bold text-lg text-[#3A492E]">luzli</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#5D6655] tabular-nums">
            {formatWeekdayHe(todayYmd).replace('יום ', '')} {formatShortHeDate(todayYmd)} · {freeMinutesLeft} דק׳ פנויות
          </span>
          <button
            type="button"
            onClick={() => setShowDemoDrawer((v) => !v)}
            aria-label="תפריט בדיקה"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-[#EFE5D3]/70 text-[#3A492E]"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Demo Drawer */}
      {showDemoDrawer && (
        <div className="lg:hidden bg-[#EFE5D3] border-b border-[#DFCBB0] px-4 py-3 flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => setClockMode((m) => (m === 'live' ? 'fixture' : 'live'))}
            className="px-3 py-1.5 rounded-xl bg-[#FDFBF5] text-[#3A492E]"
          >
            {clockMode === 'live' ? 'זמן דמו (14.12)' : 'תאריך חי'}
          </button>
          <button
            type="button"
            onClick={() => setHasCompletedOnboarding(false)}
            className="px-3 py-1.5 rounded-xl bg-[#FDFBF5] text-[#3A492E]"
          >
            שאלות פתיחה
          </button>
          <button
            type="button"
            onClick={() => {
              setReturningAfterBreak((v) => !v);
              setActiveTab('now');
            }}
            className="px-3 py-1.5 rounded-xl bg-[#FDFBF5] text-[#3A492E]"
          >
            ברוכה השבה
          </button>
          <button
            type="button"
            onClick={() => setFeedbackState({ task: tasks[0] })}
            className="px-3 py-1.5 rounded-xl bg-[#FDFBF5] text-[#3A492E]"
          >
            משוב איך היה
          </button>
          <button
            type="button"
            onClick={handleResetDemo}
            className="px-3 py-1.5 rounded-xl bg-[#F0C9C2]/70 text-[#5C3A34]"
          >
            איפוס נוי
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {/* Desktop Top Context Strip */}
          <div className="hidden lg:flex items-center justify-between gap-6 mb-8 pb-5 border-b border-[#E5DEC9]">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#6B7462] tabular-nums">
                <span>
                  {formatWeekdayHe(todayYmd)}, {formatShortHeDate(todayYmd)}.{todayYmd.slice(0, 4)} · {nowHhmm} · שלום נוי
                </span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setClockMode((m) => (m === 'live' ? 'fixture' : 'live'))}
                  className="text-[#6E855B] hover:text-[#3A492E] underline underline-offset-4"
                >
                  {clockMode === 'live'
                    ? 'זמן הדמו (ב׳ 14.12)'
                    : 'חזור לתאריך חי'}
                </button>
              </div>
              <h1 className="text-2xl font-display font-bold text-[#3A492E] mt-0.5">
                {activeTab === 'now' && 'המיקוד של עכשיו'}
                {activeTab === 'timeline' && 'ציר הזמן היומי'}
                {activeTab === 'all' && 'כל המשימות'}
                {activeTab === 'moodle' && 'סנכרון מודל'}
                {activeTab === 'settings' && 'הגדרות ושיטה'}
              </h1>
            </div>

            <DailyBalanceRing completedRatio={completedRatio} freeMinutes={freeMinutesLeft} />
          </div>

          {activeTab === 'now' && (
            <NowView
              nowTasks={nowTasks}
              totalOpenCount={totalOpenCount}
              freeMinutesToday={freeMinutesLeft}
              profile={profile}
              todayYmd={todayYmd}
              returningAfterBreak={returningAfterBreak}
              onDismissWelcomeBack={() => setReturningAfterBreak(false)}
              onQuickAddTask={handleQuickAddTask}
              onBrainDumpTasks={handleBrainDumpTasks}
              onUndoTask={handleUndoTask}
              onUpdateTaskTitle={handleUpdateTaskTitle}
              onUpdateTaskDay={handleUpdateTaskDay}
              onToggleTaskDone={handleToggleTaskDone}
              onStartFocus={(t) => setFocusTaskId(t.id)}
              onOpenBreakdown={(t) => setBreakdownTaskId(t.id)}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'timeline' && (
            <TimelineView
              tasks={tasks}
              calendar={studentCalendar}
              profile={profile}
              todayYmd={todayYmd}
              nowMinutes={nowMinutes}
              nowHhmm={nowHhmm}
              onSelectTask={(t) => setBreakdownTaskId(t.id)}
              onStartFocus={(t) => setFocusTaskId(t.id)}
            />
          )}

          {activeTab === 'all' && (
            <AllTasksView
              tasks={tasks}
              todayYmd={todayYmd}
              onMoveToTomorrow={handleMoveToTomorrow}
              onAcceptMoodleDue={handleAcceptMoodleDue}
              onArchiveRemovedTask={handleArchiveRemovedTask}
              onToggleDone={handleToggleTaskDone}
              onOpenBreakdown={(t) => setBreakdownTaskId(t.id)}
              onStartFocus={(t) => setFocusTaskId(t.id)}
            />
          )}

          {activeTab === 'moodle' && (
            <MoodleSyncView
              tasks={tasks}
              lastSyncAt={lastSyncAt}
              syncStatus={syncStatus}
              onSyncSuccess={handleSyncSuccess}
              onSimulateSyncFailure={handleSimulateSyncFailure}
              onSimulateEarlierDeadline={handleSimulateEarlierDeadline}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              profile={profile}
              revertedLearnedKeys={revertedLearnedKeys}
              onChangeMethod={handleChangeMethod}
              onChangeRemindersMax={handleChangeRemindersMax}
              onChangeQuietHours={handleChangeQuietHours}
              onAddProtectedTime={handleAddProtectedTime}
              onRemoveProtectedTime={handleRemoveProtectedTime}
              onRevertLearned={handleRevertLearned}
            />
          )}
        </div>
      </main>

      {/* Mobile Floating + Quick Add FAB (matches Image 3) */}
      {activeTab !== 'now' && (
        <button
          type="button"
          onClick={() => setActiveTab('now')}
          aria-label="הוספת משימה מהירה"
          className="lg:hidden fixed bottom-20 left-4 z-40 w-12 h-12 rounded-full bg-[#6E855B] text-white shadow-md flex items-center justify-center active:scale-95 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* Mobile Bottom Tab Bar (matches Image 3 sand bottom bar + top active indicator) */}
      <nav
        aria-label="ניווט תחתון"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#E7D8BE] border-t border-[#DFCBB0] grid grid-cols-5 h-16"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active ? 'text-[#3A492E]' : 'text-[#6B6253]'
              }`}
            >
              {active && (
                <span
                  className="absolute top-0 inset-x-2 h-0.5 bg-[#6E855B] rounded-full"
                  aria-hidden="true"
                />
              )}
              <Icon className={`w-5 h-5 ${active ? 'text-[#6E855B]' : ''}`} />
              <span className="truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      {breakdownTask && (
        <TaskBreakdownModal
          task={breakdownTask}
          onClose={() => setBreakdownTaskId(null)}
          onUpdateSteps={handleUpdateSteps}
        />
      )}

      {focusTask && (
        <FocusSessionModal
          task={focusTask}
          methodId={profile.methodId.value}
          focusMinutes={profile.focusMinutes.value}
          onClose={() => setFocusTaskId(null)}
          onCompleteForFeedback={handleCompleteFocusForFeedback}
        />
      )}

      {feedbackState && (
        <FeedbackModal
          task={feedbackState.task}
          completedStepTitle={feedbackState.completedStepTitle}
          insightText={insightText}
          onRate={handleRateFeedback}
          onClose={() => setFeedbackState(null)}
        />
      )}
    </div>
  );
}
