# Habit Tracker

## Current State
New project. No existing backend or frontend.

## Requested Changes (Diff)

### Add
- Habit management: create, rename, delete habits (name + optional emoji icon)
- Daily check-in: mark a habit as complete for today
- Streak tracking: count consecutive days a habit has been completed
- 30-day progress calendar: visual grid showing which days a habit was completed in the last 30 days
- Dashboard view: list all habits with today's completion status, current streak, and completion rate
- Motivational stats: overall completion rate for the current week

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend (Motoko):
   - Data model: Habit (id, name, icon, createdAt), CompletionLog (habitId, date as Text "YYYY-MM-DD")
   - CRUD for habits: createHabit, getHabits, deleteHabit, renameHabit
   - Log completion: toggleCompletion(habitId, date) -- add or remove a completion entry
   - Queries: getCompletionsForHabit(habitId) returns list of date strings, getStreakForHabit(habitId)
   - Query: getTodayCompletions() returns list of completed habitIds for today

2. Frontend (React + Tailwind):
   - App layout: sidebar or top nav with app name/logo
   - Dashboard page: habit list with today checkbox, streak badge, 30-day mini calendar row
   - Add habit modal: name input + emoji picker (small set of common emojis)
   - Habit detail: 30-day full calendar grid, streak count, completion rate
   - Empty state for no habits
   - Responsive design (mobile-friendly)
