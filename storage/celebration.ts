import { getData, storeData } from "@/storage";
import { DataKeys } from "@/constants";

// Whether the user has already seen the first-day confetti on Gratitude.
export const getSeenFirstDayConfetti = async (): Promise<boolean> => {
  return (await getData(DataKeys.SeenFirstDayConfetti)) === true;
};

export const setSeenFirstDayConfetti = async () => {
  await storeData(DataKeys.SeenFirstDayConfetti, true);
};
