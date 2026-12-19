import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Coffee, Leaf, Play } from 'lucide-react';
import type { CalendarEvent, Task, UserProfile } from '../contracts/entities.ts';
import {
  addDaysYmd,
  buildDailyTimeline,
  formatShortHeDate,
  formatWeekdayHe,
  minutesToHHMM,
} from '../utils/hebrewParser.ts';

interface TimelineViewProps {
  tasks: Task[];
  calendar: CalendarEvent[];
  profile: UserProfile;
  todayYmd: string;
  nowMinutes: number;
  nowHhmm: string;
  onSelectTask: (task: Task) => void;
  onStartFocus: (task: Task) => void;
}

export function TimelineView({
  tasks,
  calendar,
  profile,
  todayYmd,
  nowMinutes,
  nowHhmm,
  onSelectTask,
  onStartFocus,
}: TimelineViewProps) {
  const [selectedYmd, setSelectedYmd] = useState(todayYmd);

  useEffect(() => {
    setSelectedYmd(todayYmd);
  }, [todayYmd]);

  const weekDays = Array.from({ length: 6 }, (_, i) => addDaysYmd(todayYmd, i));
  const { blocks, freeMinutesLeft } = buildDailyTimeline(
    selectedYmd,
    tasks,
    calendar,
    profile,
    todayYmd,
    nowMinutes
  );

  return (
    <div className="space-y-6">
      {/* Header & Day Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-[#3A492E]">
            ציר הזמן של {formatWeekdayHe(selectedYmd)} · {formatShortHeDate(selectedYmd)}
          </h2>
          <p className="text-sm text-[#6B7462] tabular-nums">
            {selectedYmd === todayYmd ? `עכשיו ${nowHhmm} · ` : ''}
            בלוקים של משימות בחלונות הפנויים · נשארו {freeMinutesLeft} דקות מרווח נשימה
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {weekDays.map((ymd) => {
            const active = ymd === selectedYmd;
            const label = ymd === todayYmd ? 'היום' : formatWeekdayHe(ymd).replace('יום ', '');
            return (
              <button
                key={ymd}
                type="button"
                onClick={() => setSelectedYmd(ymd)}
                className={`min-h-[42px] px-3.5 py-2 rounded-2xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  active
                    ? 'bg-[#6E855B] text-white'
                    : 'bg-[#FDFBF5] border border-[#E5DEC9] text-[#3A492E] hover:bg-[#EFE5D3]'
                }`}
              >
                {label} · {formatShortHeDate(ymd)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sand-track timeline matching Image 2 (desktop structured grid) & Image 3 (vertical timeline track with nodes) */}
      <div className="bg-[#FDFBF5] border border-[#E5DEC9] rounded-3xl p-5 sm:p-7">
        {blocks.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#6B7462]">
            יום פנוי לגמרי מהרצאות ומאירועים קבועים. אפשר להוסיף משימה או ליהנות ממנוחה.
          </div>
        ) : (
          <div className="relative pr-6 sm:pr-8 space-y-4">
            {/* Vertical warm sand line */}
            <div
              className="absolute top-3 bottom-3 right-2.5 sm:right-3 w-0.5 bg-[#DFCBB0]"
              aria-hidden="true"
            />

            {blocks.map((block) => {
              const isCalendar = block.kind === 'calendar';
              const isProtected = block.kind === 'protected';
              const linkedTask = block.taskId ? tasks.find((t) => t.id === block.taskId) : undefined;

              const cardStyle = isProtected
                ? 'bg-[#F0C9C2]/45 border-[#ECC4BB] text-[#4E312C]'
                : isCalendar
                ? 'bg-[#EFE5D3]/60 border-[#DFCBB0] text-[#3A492E]'
                : block.category === 'study'
                ? 'bg-[#BDD2E4]/50 border-[#A9C2D8] text-[#2A3D4D]'
                : 'bg-[#F0C9C2]/40 border-[#ECC4BB] text-[#4E312C]';

              const nodeColor = isProtected
                ? 'bg-[#F0C9C2] border-[#C98A7F]'
                : isCalendar
                ? 'bg-[#DFCBB0] border-[#B49A78]'
                : 'bg-[#6E855B] border-[#6E855B]';

              return (
                <div key={block.id} className="relative">
                  {/* Timeline node dot */}
                  <span
                    className={`absolute -right-[21px] sm:-right-[25px] top-5 w-3.5 h-3.5 rounded-full border-2 ${nodeColor}`}
                    aria-hidden="true"
                  />

                  <div className={`rounded-2xl border p-4 transition-colors ${cardStyle}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 w-9 h-9 rounded-xl bg-[#FDFBF5]/80 flex items-center justify-center shrink-0">
                          {isProtected ? (
                            <Coffee className="w-4 h-4 text-[#7D4D44]" />
                          ) : isCalendar ? (
                            <Calendar className="w-4 h-4 text-[#6E5C44]" />
                          ) : block.category === 'study' ? (
                            <Clock className="w-4 h-4 text-[#3F5970]" />
                          ) : (
                            <Leaf className="w-4 h-4 text-[#6E855B]" />
                          )}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="text-xs font-medium opacity-80 tabular-nums">
                              {minutesToHHMM(block.startMinute)}–{minutesToHHMM(block.endMinute)}
                            </span>
                            {block.reasonHe && (
                              <>
                                <span className="opacity-50" aria-hidden="true">
                                  ·
                                </span>
                                <span className="text-xs font-medium text-[#3A492E]">
                                  למה כאן: {block.reasonHe}
                                </span>
                              </>
                            )}
                          </div>

                          <h3 className="text-base font-display font-semibold mt-0.5">
                            {block.title}
                          </h3>
                          <div className="text-xs opacity-80 mt-0.5 tabular-nums">
                            {block.subtitle}
                          </div>
                        </div>
                      </div>

                      {linkedTask && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onSelectTask(linkedTask)}
                            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FDFBF5]/90 hover:bg-[#FDFBF5] text-xs font-medium text-[#3A492E]"
                          >
                            פירוק לצעדים
                          </button>
                          <button
                            type="button"
                            onClick={() => onStartFocus(linkedTask)}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#6E855B] hover:bg-[#5D734C] text-white text-xs font-medium inline-flex items-center gap-1"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>התחל</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
