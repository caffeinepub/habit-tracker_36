import { Check } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { HabitWithCompletions } from "../backend.d";
import { useToggleCompletion } from "../hooks/useQueries";
import { calculateStreak, getLastNDays } from "../utils/habitUtils";

interface HabitCardProps {
  habitWithCompletions: HabitWithCompletions;
  today: string;
  index: number;
  onOpen: () => void;
}

export default function HabitCard({
  habitWithCompletions,
  today,
  index,
  onOpen,
}: HabitCardProps) {
  const { habit, completions } = habitWithCompletions;
  const toggle = useToggleCompletion();

  const isDoneToday = completions.includes(today);
  const streak = calculateStreak(completions);
  const last30 = getLastNDays(30);
  const completionSet = new Set(completions);

  async function handleToggle(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await toggle.mutateAsync({ habitId: habit.id, date: today });
      if (!isDoneToday) {
        toast.success(`${habit.icon} ${habit.name} completed!`, {
          duration: 2000,
        });
      }
    } catch {
      toast.error("Failed to update habit");
    }
  }

  return (
    <button
      type="button"
      className={`card-habit rounded-2xl p-4 cursor-pointer w-full text-left ${
        isDoneToday ? "card-habit-completed" : ""
      }`}
      onClick={onOpen}
      aria-label={`${habit.name} - ${isDoneToday ? "completed" : "not completed"} today. Click to view details.`}
    >
      <div className="flex items-center gap-3">
        {/* Toggle button */}
        <motion.button
          className={`toggle-circle ${isDoneToday ? "toggle-circle-done" : ""}`}
          onClick={handleToggle}
          disabled={toggle.isPending}
          whileTap={{ scale: 0.85 }}
          aria-label={isDoneToday ? "Mark as incomplete" : "Mark as complete"}
          data-ocid={`habit.checkbox.${index + 1}`}
        >
          <AnimatedCheck isDone={isDoneToday} />
        </motion.button>

        {/* Icon + Name */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-2xl leading-none">{habit.icon}</span>
          <div className="min-w-0">
            <p
              className={`font-display font-bold text-base leading-tight truncate transition-all duration-300 ${
                isDoneToday
                  ? "text-muted-foreground line-through"
                  : "text-foreground"
              }`}
            >
              {habit.name}
            </p>
            {streak > 0 && (
              <p className="font-body text-xs streak-text font-semibold">
                🔥 {streak} day{streak !== 1 ? "s" : ""} streak
              </p>
            )}
          </div>
        </div>

        {/* Streak badge for large streaks */}
        {streak >= 7 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex-shrink-0 px-2 py-0.5 rounded-full bg-streak/15 border border-streak/30"
          >
            <span className="font-display font-bold text-xs streak-text">
              {streak}🔥
            </span>
          </motion.div>
        )}
      </div>

      {/* 30-day dots */}
      <div className="mt-3 flex gap-[3px] flex-wrap">
        {last30.map((dateStr, i) => {
          const completed = completionSet.has(dateStr);
          const isToday = dateStr === today;
          return (
            <div
              key={dateStr}
              title={dateStr}
              className={`rounded-full transition-all duration-200 ${
                isToday && completed
                  ? "dot-today-completed"
                  : completed
                    ? "dot-completed"
                    : "dot-empty"
              }`}
              style={{
                width: "7px",
                height: "7px",
                animationDelay: `${i * 10}ms`,
              }}
            />
          );
        })}
      </div>
    </button>
  );
}

function AnimatedCheck({ isDone }: { isDone: boolean }) {
  return (
    <motion.div
      initial={false}
      animate={isDone ? { scale: 1, opacity: 1 } : { scale: 0.5, opacity: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
    >
      <Check
        className="w-4 h-4"
        style={{ color: "oklch(0.12 0.02 160)" }}
        strokeWidth={3}
      />
    </motion.div>
  );
}
