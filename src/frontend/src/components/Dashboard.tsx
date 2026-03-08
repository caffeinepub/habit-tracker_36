import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Flame, LogOut, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { HabitWithCompletions } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useHabitsWithCompletions } from "../hooks/useQueries";
import {
  formatDateFriendly,
  getDayLabel,
  getTodayString,
} from "../utils/habitUtils";
import AddHabitModal from "./AddHabitModal";
import HabitCard from "./HabitCard";
import HabitDetailSheet from "./HabitDetailSheet";
import WeeklyStrip from "./WeeklyStrip";

export default function Dashboard() {
  const { identity, clear } = useInternetIdentity();
  const { data: habits, isLoading } = useHabitsWithCompletions();
  const [addOpen, setAddOpen] = useState(false);
  const [selectedHabit, setSelectedHabit] =
    useState<HabitWithCompletions | null>(null);

  const today = getTodayString();
  const principal = identity?.getPrincipal().toString() ?? "";
  const shortPrincipal =
    principal.length > 10
      ? `${principal.slice(0, 5)}…${principal.slice(-4)}`
      : principal;

  const todayDayLabel = getDayLabel(today);
  const todayFormatted = formatDateFriendly(today);

  return (
    <div className="bg-mesh min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/50 glass">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Flame className="w-4 h-4 text-primary" />
            </div>
            <span className="font-display font-bold text-base tracking-tight">
              Streakly
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-muted/50">
              <div className="w-2 h-2 rounded-full bg-success shadow-[0_0_6px_oklch(0.68_0.17_160_/_0.7)]" />
              <span className="text-xs text-muted-foreground font-body">
                {shortPrincipal}
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={clear}
              data-ocid="nav.logout_button"
              className="text-muted-foreground hover:text-foreground hover:bg-muted/50 h-8 w-8 p-0"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 pb-24 pt-6">
        {/* Date + CTA row */}
        <div className="flex items-start justify-between mb-6">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <p className="text-muted-foreground font-body text-sm mb-0.5">
              {todayDayLabel}
            </p>
            <h1 className="font-display font-black text-3xl tracking-tight">
              {todayFormatted}
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <Button
              onClick={() => setAddOpen(true)}
              data-ocid="habit.add_button"
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-display font-bold rounded-xl glow-violet transition-all duration-200 hover:scale-105 active:scale-95 gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add habit
            </Button>
          </motion.div>
        </div>

        {/* Weekly strip */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="mb-6"
        >
          <WeeklyStrip habits={habits ?? []} today={today} />
        </motion.div>

        {/* Habit list */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg">Your habits</h2>
            {!isLoading && habits && habits.length > 0 && (
              <span className="text-muted-foreground font-body text-sm">
                {habits.filter((h) => h.completions.includes(today)).length} /{" "}
                {habits.length} today
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="space-y-3" data-ocid="habit.loading_state">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 rounded-2xl bg-muted/60" />
              ))}
            </div>
          ) : habits && habits.length > 0 ? (
            <div className="space-y-3" data-ocid="habit.list">
              <AnimatePresence mode="popLayout">
                {habits.map((hw, idx) => (
                  <motion.div
                    key={hw.habit.id.toString()}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -8 }}
                    transition={{ duration: 0.3, delay: idx * 0.05 }}
                    data-ocid={`habit.item.${idx + 1}`}
                  >
                    <HabitCard
                      habitWithCompletions={hw}
                      today={today}
                      index={idx}
                      onOpen={() => setSelectedHabit(hw)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              data-ocid="habit.empty_state"
              className="flex flex-col items-center justify-center py-16 px-8 rounded-2xl border border-dashed border-border/60 text-center"
            >
              <div className="text-5xl mb-4">🌱</div>
              <h3 className="font-display font-bold text-lg mb-2">
                No habits yet
              </h3>
              <p className="text-muted-foreground font-body text-sm mb-6 max-w-xs">
                Start your journey by adding your first habit. Small steps lead
                to big changes.
              </p>
              <Button
                onClick={() => setAddOpen(true)}
                className="bg-primary text-primary-foreground hover:bg-primary/90 font-display font-bold rounded-xl gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Add your first habit
              </Button>
            </motion.div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 px-6 text-center border-t border-border/30">
        <p className="text-muted-foreground/50 font-body text-xs">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary/60 hover:text-primary transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>

      {/* Modals */}
      <AddHabitModal open={addOpen} onClose={() => setAddOpen(false)} />

      <HabitDetailSheet
        habitWithCompletions={selectedHabit}
        today={today}
        onClose={() => setSelectedHabit(null)}
      />
    </div>
  );
}
