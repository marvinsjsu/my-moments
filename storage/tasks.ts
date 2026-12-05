import { getData, storeData } from "@/storage";
import { DataKeys } from "@/constants";

import { TaskItem } from "@/types/data";

export const getTasks = async (): Promise<TaskItem[]> => {
  const tasks = await getData(DataKeys.TaskData);
  return Array.isArray(tasks) ? tasks : [];
};

export const saveTasks = async (tasks: TaskItem[]) => {
  await storeData(DataKeys.TaskData, tasks);
};
