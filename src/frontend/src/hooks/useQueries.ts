import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { HabitWithCompletions } from "../backend.d";
import { useActor } from "./useActor";

export function useHabitsWithCompletions() {
  const { actor, isFetching } = useActor();
  return useQuery<HabitWithCompletions[]>({
    queryKey: ["habitsWithCompletions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getHabitsWithCompletions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateHabit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, icon }: { name: string; icon: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createHabit(name, icon);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["habitsWithCompletions"],
      });
    },
  });
}

export function useDeleteHabit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (habitId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteHabit(habitId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["habitsWithCompletions"],
      });
    },
  });
}

export function useRenameHabit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      habitId,
      newName,
    }: {
      habitId: bigint;
      newName: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.renameHabit(habitId, newName);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["habitsWithCompletions"],
      });
    },
  });
}

export function useToggleCompletion() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      habitId,
      date,
    }: {
      habitId: bigint;
      date: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.toggleCompletion(habitId, date);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["habitsWithCompletions"],
      });
    },
  });
}
