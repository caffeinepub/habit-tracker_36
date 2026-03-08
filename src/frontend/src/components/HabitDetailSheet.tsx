import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Check, Loader2, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { HabitWithCompletions } from "../backend.d";
import { useDeleteHabit, useRenameHabit } from "../hooks/useQueries";
import {
  calculateStreak,
  getCompletionRate,
  getDayLabel,
  getLastNDays,
} from "../utils/habitUtils";

interface HabitDetailSheetProps {
  habitWithCompletions: HabitWithCompletions | null;
  today: string;
  onClose: () => void;
}

export default function HabitDetailSheet({
  habitWithCompletions,
  today,
  onClose,
}: HabitDetailSheetProps) {
  const [newName, setNewName] = useState("");
  const deleteHabit = useDeleteHabit();
  const renameHabit = useRenameHabit();

  useEffect(() => {
    if (habitWithCompletions) {
      setNewName(habitWithCompletions.habit.name);
    }
  }, [habitWithCompletions]);

  if (!habitWithCompletions) return null;

  const { habit, completions } = habitWithCompletions;
  const streak = calculateStreak(completions);
  const completionRate = getCompletionRate(completions);
  const last30 = getLastNDays(30);
  const completionSet = new Set(completions);

  async function handleRename(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim() || newName.trim() === habit.name) return;
    try {
      await renameHabit.mutateAsync({
        habitId: habit.id,
        newName: newName.trim(),
      });
      toast.success("Habit renamed!");
      onClose();
    } catch {
      toast.error("Failed to rename habit");
    }
  }

  async function handleDelete() {
    try {
      await deleteHabit.mutateAsync(habit.id);
      toast.success(`"${habit.name}" deleted`);
      onClose();
    } catch {
      toast.error("Failed to delete habit");
    }
  }

  // Build calendar weeks for last 30 days (7-column grid)
  // Pad start to align to Sunday
  const firstDate = new Date(`${last30[0]}T12:00:00`);
  const startDay = firstDate.getDay(); // 0 = Sunday
  const paddedDays: (string | null)[] = [
    ...Array(startDay).fill(null),
    ...last30,
  ];
  // pad end
  while (paddedDays.length % 7 !== 0) paddedDays.push(null);

  const dayLabels = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <Sheet open={!!habitWithCompletions} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        className="bg-popover border-border w-full sm:max-w-md flex flex-col gap-0 p-0 overflow-y-auto"
        data-ocid="habit_detail.sheet"
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-border">
          <SheetHeader>
            <div className="flex items-center gap-3">
              <span className="text-4xl">{habit.icon}</span>
              <div>
                <SheetTitle className="font-display font-bold text-xl text-left">
                  {habit.name}
                </SheetTitle>
                {streak > 0 ? (
                  <p className="streak-text font-body font-semibold text-sm">
                    🔥 {streak} day{streak !== 1 ? "s" : ""} streak
                  </p>
                ) : (
                  <p className="text-muted-foreground font-body text-sm">
                    No active streak
                  </p>
                )}
              </div>
            </div>
          </SheetHeader>
        </div>

        <div className="flex-1 px-6 py-5 space-y-6">
          {/* Stats row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-card/50 p-4">
              <p className="text-muted-foreground font-body text-xs mb-1">
                Current streak
              </p>
              <p className="font-display font-black text-2xl streak-text">
                {streak}
                <span className="text-lg ml-1">🔥</span>
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card/50 p-4">
              <p className="text-muted-foreground font-body text-xs mb-1">
                30-day rate
              </p>
              <p className="font-display font-black text-2xl text-primary">
                {completionRate}%
              </p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-body text-sm font-semibold text-foreground">
                Last 30 days
              </p>
              <p className="font-body text-xs text-muted-foreground">
                {last30.filter((d) => completionSet.has(d)).length} / 30 days
              </p>
            </div>
            <Progress value={completionRate} className="h-2 bg-muted" />
          </div>

          {/* Calendar grid */}
          <div className="space-y-2">
            <p className="font-body text-sm font-semibold text-foreground">
              History
            </p>
            {/* Day labels */}
            <div className="grid grid-cols-7 gap-1">
              {dayLabels.map((d) => (
                <div
                  key={d}
                  className="text-center text-xs text-muted-foreground font-body py-1"
                >
                  {d}
                </div>
              ))}
            </div>
            {/* Calendar cells */}
            <div className="grid grid-cols-7 gap-1">
              {paddedDays.map((dateStr, i) => {
                if (!dateStr) {
                  // biome-ignore lint/suspicious/noArrayIndexKey: padding cells have no stable key
                  return <div key={`pad-${i}`} />;
                }
                const completed = completionSet.has(dateStr);
                const isToday = dateStr === today;
                const dayNum = new Date(`${dateStr}T12:00:00`).getDate();

                return (
                  <motion.div
                    key={dateStr}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.008 }}
                    title={`${dateStr}${completed ? " ✓" : ""}`}
                    className={`aspect-square rounded-lg flex items-center justify-center text-xs font-body font-semibold transition-all ${
                      isToday
                        ? completed
                          ? "bg-success shadow-[0_0_8px_oklch(0.68_0.17_160_/_0.6)] text-success-foreground ring-1 ring-success/50"
                          : "ring-1 ring-primary/50 text-primary bg-primary/10"
                        : completed
                          ? "bg-primary/25 text-primary"
                          : "bg-muted/50 text-muted-foreground/60"
                    }`}
                  >
                    {isToday && completed ? (
                      <Check className="w-3 h-3" strokeWidth={3} />
                    ) : (
                      dayNum
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Rename */}
          <form onSubmit={handleRename} className="space-y-2">
            <p className="font-body text-sm font-semibold text-foreground">
              Rename
            </p>
            <div className="flex gap-2">
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="bg-input border-border rounded-xl font-body h-10 focus:ring-1 focus:ring-primary/50 focus:border-primary/50"
                placeholder="Habit name"
              />
              <Button
                type="submit"
                disabled={
                  !newName.trim() ||
                  newName.trim() === habit.name ||
                  renameHabit.isPending
                }
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-body px-4 disabled:opacity-50 shrink-0"
                data-ocid="habit_detail.save_button"
              >
                {renameHabit.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Save"
                )}
              </Button>
            </div>
          </form>

          {/* Delete */}
          <div className="pt-2 border-t border-border">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full border-destructive/30 text-destructive hover:bg-destructive/10 hover:border-destructive/50 rounded-xl font-body gap-2"
                  data-ocid="habit_detail.delete_button"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete habit
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-popover border-border rounded-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-display font-bold">
                    Delete "{habit.name}"?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="font-body text-muted-foreground">
                    This will permanently delete this habit and all its history.
                    This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-xl font-body">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    disabled={deleteHabit.isPending}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl font-body"
                  >
                    {deleteHabit.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : null}
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
