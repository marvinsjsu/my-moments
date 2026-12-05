import { TaskItem } from "@/types/data";

// How long a checked (or unchecked) task stays in place before the list
// re-sorts, so the user sees the check before the row moves (as in MyMoment).
export const TASK_SORT_DELAY_MS = 850;

// Task ids are "<timestamp>-<counter>". Compare each part numerically so
// "…-10" sorts after "…-9"; fall back to string order for anything else.
export const compareTaskIds = (a: string, b: string): number => {
  const aParts = a.split("-").map(Number);
  const bParts = b.split("-").map(Number);

  if (aParts.some(Number.isNaN) || bParts.some(Number.isNaN)) {
    return a < b ? -1 : a > b ? 1 : 0;
  }

  for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
    const diff = (aParts[i] ?? 0) - (bParts[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
};

// Open tasks first, then completed ones; each group oldest first (by id).
export const sortTasks = (tasks: TaskItem[]): TaskItem[] => {
  const byId = (a: TaskItem, b: TaskItem) => compareTaskIds(a.id, b.id);
  const open = tasks.filter((task) => !task.completed).sort(byId);
  const done = tasks.filter((task) => task.completed).sort(byId);
  return [...open, ...done];
};

export const isSorted = (tasks: TaskItem[]): boolean =>
  sortTasks(tasks).every((task, index) => task.id === tasks[index].id);

// The task to work on next: the first one in the list that isn't done.
// Open tasks are kept oldest first, so this is the oldest open task.
export const getCurrentTask = (tasks: TaskItem[]): TaskItem | undefined =>
  tasks.find((task) => !task.completed);
