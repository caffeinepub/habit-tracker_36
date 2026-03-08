import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateHabit } from "../hooks/useQueries";

const EMOJI_OPTIONS = [
  "💪",
  "🏃",
  "📚",
  "💧",
  "🧘",
  "😴",
  "🥗",
  "🎯",
  "🎨",
  "🎵",
  "🏋️",
  "🚶",
  "✍️",
  "🧹",
  "💊",
  "🌿",
  "☀️",
  "🎸",
  "🧠",
  "🏊",
  "🎤",
  "🍎",
  "🧘‍♀️",
  "📝",
  "🌅",
  "🦷",
  "🚰",
  "🏠",
  "🌳",
  "📓",
];

interface AddHabitModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AddHabitModal({ open, onClose }: AddHabitModalProps) {
  const [name, setName] = useState("");
  const [selectedEmoji, setSelectedEmoji] = useState("💪");
  const createHabit = useCreateHabit();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      await createHabit.mutateAsync({
        name: name.trim(),
        icon: selectedEmoji,
      });
      toast.success(`${selectedEmoji} "${name.trim()}" added!`);
      setName("");
      setSelectedEmoji("💪");
      onClose();
    } catch {
      toast.error("Failed to create habit");
    }
  }

  function handleOpenChange(open: boolean) {
    if (!open) {
      onClose();
      setName("");
      setSelectedEmoji("💪");
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="bg-popover border-border rounded-2xl max-w-md w-full p-6 shadow-card"
        data-ocid="add_habit.modal"
      >
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-xl">
            New habit
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-5">
          {/* Name input */}
          <div className="space-y-2">
            <Label
              htmlFor="habit-name"
              className="font-body text-sm font-semibold text-foreground"
            >
              Habit name
            </Label>
            <Input
              id="habit-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Morning workout"
              className="bg-input border-border rounded-xl font-body text-base h-11 focus:ring-1 focus:ring-primary/50 focus:border-primary/50"
              autoFocus
              autoComplete="off"
              data-ocid="add_habit.input"
            />
          </div>

          {/* Emoji picker */}
          <div className="space-y-2">
            <Label className="font-body text-sm font-semibold text-foreground">
              Icon
            </Label>
            <div className="grid grid-cols-10 gap-1.5 p-3 rounded-xl bg-muted/40 border border-border">
              {EMOJI_OPTIONS.map((emoji) => (
                <motion.button
                  key={emoji}
                  type="button"
                  onClick={() => setSelectedEmoji(emoji)}
                  whileTap={{ scale: 0.85 }}
                  className={`w-8 h-8 rounded-lg text-lg flex items-center justify-center transition-all duration-150 ${
                    selectedEmoji === emoji
                      ? "bg-primary/20 ring-1 ring-primary/50 scale-110"
                      : "hover:bg-muted"
                  }`}
                  aria-label={`Select ${emoji}`}
                >
                  {emoji}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Preview */}
          <AnimatePresence mode="wait">
            {name.trim() && (
              <motion.div
                key="preview"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex items-center gap-3 p-3 rounded-xl border border-primary/20 bg-primary/5">
                  <span className="text-2xl">{selectedEmoji}</span>
                  <p className="font-display font-bold text-sm text-foreground">
                    {name.trim()}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 rounded-xl border-border font-body"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!name.trim() || createHabit.isPending}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-display font-bold glow-violet disabled:opacity-50"
              data-ocid="add_habit.submit_button"
            >
              {createHabit.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Add habit
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
