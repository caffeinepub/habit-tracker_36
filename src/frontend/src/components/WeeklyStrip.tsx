import type { HabitWithCompletions } from "../backend.d";
import { getDayLabel, getLastNDays } from "../utils/habitUtils";

interface WeeklyStripProps {
  habits: HabitWithCompletions[];
  today: string;
}

export default function WeeklyStrip({ habits, today }: WeeklyStripProps) {
  const last7 = getLastNDays(7);

  function getCompletionFraction(dateStr: string): number {
    if (habits.length === 0) return 0;
    const completed = habits.filter((h) =>
      h.completions.includes(dateStr),
    ).length;
    return completed / habits.length;
  }

  return (
    <div className="flex gap-1.5 bg-card/50 border border-border rounded-2xl p-3">
      {last7.map((dateStr) => {
        const isToday = dateStr === today;
        const fraction = getCompletionFraction(dateStr);
        const hasAny = fraction > 0;
        const allDone = fraction === 1 && habits.length > 0;

        return (
          <div
            key={dateStr}
            className="flex-1 flex flex-col items-center gap-1.5"
          >
            <span
              className={`font-body text-xs font-medium ${
                isToday ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {getDayLabel(dateStr)}
            </span>
            <div
              className={`w-full h-8 rounded-lg relative overflow-hidden transition-all duration-300 ${
                isToday ? "ring-1 ring-primary/50" : ""
              } ${
                allDone
                  ? "bg-success/20"
                  : hasAny
                    ? "bg-primary/10"
                    : "bg-muted/40"
              }`}
            >
              {/* fill bar */}
              {fraction > 0 && (
                <div
                  className={`absolute bottom-0 left-0 right-0 transition-all duration-500 rounded-lg ${
                    allDone ? "bg-success/50" : "bg-primary/30"
                  }`}
                  style={{ height: `${fraction * 100}%` }}
                />
              )}
            </div>
            <span
              className={`font-body text-xs tabular-nums ${
                isToday ? "text-foreground font-bold" : "text-muted-foreground"
              }`}
            >
              {new Date(`${dateStr}T12:00:00`).getDate()}
            </span>
          </div>
        );
      })}
    </div>
  );
}
