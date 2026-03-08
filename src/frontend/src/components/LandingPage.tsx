import { Button } from "@/components/ui/button";
import { CheckCircle2, Flame, Loader2, TrendingUp, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const SAMPLE_HABITS = [
  { icon: "💪", name: "Workout", streak: 12, done: true },
  { icon: "📚", name: "Read 30 mins", streak: 7, done: true },
  { icon: "💧", name: "Drink water", streak: 21, done: false },
  { icon: "🧘", name: "Meditate", streak: 5, done: true },
];

const FEATURES = [
  {
    icon: <Flame className="w-5 h-5" />,
    title: "Streak Tracking",
    desc: "Watch your consistency compound day by day",
  },
  {
    icon: <TrendingUp className="w-5 h-5" />,
    title: "30-Day View",
    desc: "See patterns in your progress at a glance",
  },
  {
    icon: <CheckCircle2 className="w-5 h-5" />,
    title: "One-tap Logging",
    desc: "Check off habits in seconds, not minutes",
  },
  {
    icon: <Zap className="w-5 h-5" />,
    title: "Instant Sync",
    desc: "Your data, always on-chain and private",
  },
];

export default function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="landing-bg min-h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <header className="px-6 py-5 flex items-center justify-between max-w-5xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-2"
        >
          <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
            <Flame className="w-4 h-4 text-primary" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight">
            Streakly
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Button
            onClick={login}
            disabled={isLoggingIn}
            variant="outline"
            className="border-border/60 hover:border-primary/40 hover:bg-primary/10 font-body text-sm"
          >
            {isLoggingIn ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            Sign in
          </Button>
        </motion.div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-16 pt-8 max-w-5xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/25 bg-primary/10 text-primary text-xs font-semibold mb-6 font-body tracking-wide uppercase">
            <Flame className="w-3 h-3" />
            Build habits that stick
          </div>

          <h1 className="font-display font-black text-5xl sm:text-7xl leading-[0.95] tracking-tight mb-6">
            <span className="text-foreground">Make every</span>
            <br />
            <span
              className="text-primary"
              style={{
                textShadow: "0 0 40px oklch(0.62 0.22 290 / 0.4)",
              }}
            >
              day count.
            </span>
          </h1>

          <p className="text-muted-foreground font-body text-lg max-w-md mx-auto leading-relaxed">
            Track your daily habits, build unbreakable streaks, and watch small
            actions compound into extraordinary results.
          </p>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mb-16"
        >
          <Button
            onClick={login}
            disabled={isLoggingIn}
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-display font-bold text-base px-8 py-6 rounded-xl glow-violet transition-all duration-300 hover:scale-105 active:scale-95"
          >
            {isLoggingIn ? (
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            ) : null}
            Start building habits
          </Button>
        </motion.div>

        {/* Preview cards */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="w-full max-w-sm mb-16"
        >
          <div className="rounded-2xl border border-border bg-card/70 backdrop-blur p-4 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <span className="font-display font-bold text-sm text-foreground">
                Today's habits
              </span>
              <span className="text-xs text-muted-foreground font-body">
                3 of 4 done
              </span>
            </div>
            <div className="space-y-2">
              {SAMPLE_HABITS.map((habit, i) => (
                <motion.div
                  key={habit.name}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.08 }}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                    habit.done
                      ? "bg-success/8 border border-success/20"
                      : "bg-muted/40 border border-border"
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition-all ${
                      habit.done
                        ? "bg-success border-success shadow-[0_0_8px_oklch(0.68_0.17_160_/_0.5)]"
                        : "border-2 border-border"
                    }`}
                  >
                    {habit.done ? (
                      <CheckCircle2 className="w-4 h-4 text-success-foreground" />
                    ) : null}
                  </div>
                  <span className="text-lg leading-none">{habit.icon}</span>
                  <span
                    className={`flex-1 font-body text-sm ${
                      habit.done
                        ? "text-muted-foreground line-through"
                        : "text-foreground"
                    }`}
                  >
                    {habit.name}
                  </span>
                  <span className="text-xs streak-text font-semibold font-body">
                    🔥 {habit.streak}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-2xl"
        >
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65 + i * 0.08 }}
              className="flex flex-col items-start gap-2 p-4 rounded-xl border border-border bg-card/50"
            >
              <div className="text-primary">{f.icon}</div>
              <p className="font-display font-bold text-xs text-foreground leading-tight">
                {f.title}
              </p>
              <p className="text-muted-foreground font-body text-xs leading-relaxed">
                {f.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="py-6 px-6 text-center">
        <p className="text-muted-foreground/60 font-body text-xs">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary/70 hover:text-primary transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
