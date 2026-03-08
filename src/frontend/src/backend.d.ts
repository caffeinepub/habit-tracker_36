import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Habit {
    id: bigint;
    icon: string;
    name: string;
    createdAt: bigint;
}
export interface HabitWithCompletions {
    completions: Array<string>;
    habit: Habit;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createHabit(name: string, icon: string): Promise<Habit>;
    deleteHabit(habitId: bigint): Promise<void>;
    exportAllData(): Promise<{
        completions: Array<[bigint, Array<string>]>;
        habits: Array<Habit>;
    }>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCompletedHabitsByDate(date: string): Promise<Array<Habit>>;
    getCompletions(habitId: bigint): Promise<Array<string>>;
    getHabits(): Promise<Array<Habit>>;
    getHabitsWithCompletions(): Promise<Array<HabitWithCompletions>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    renameHabit(habitId: bigint, newName: string): Promise<Habit>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    toggleCompletion(habitId: bigint, date: string): Promise<void>;
}
