import { TaskItem } from "@/types/data";

// The task to work on next: the first one in the list that isn't done.
// New tasks are added to the top, so this is the newest open task.
export const getCurrentTask = (tasks: TaskItem[]): TaskItem | undefined =>
  tasks.find((task) => !task.completed);
