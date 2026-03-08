import { Toaster } from "@/components/ui/sonner";
import Dashboard from "./components/Dashboard";
import LandingPage from "./components/LandingPage";
import { useInternetIdentity } from "./hooks/useInternetIdentity";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-mesh flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
          <p className="text-muted-foreground font-body text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {identity ? <Dashboard /> : <LandingPage />}
      <Toaster
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast:
              "!bg-popover !border-border !text-foreground !font-body !shadow-card",
          },
        }}
      />
    </>
  );
}
