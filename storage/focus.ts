import { containsKey, getData, removeItem, storeData } from "../storage";
import { DataKeys, JournalDataKeys } from '../constants';

import { FocusItem } from "../types/data";

import { getDate } from "../utils/time";


export const getFocusKey = () => {
  return `${JournalDataKeys.FocusEntries}-${getDate()}`;
};

type FocusData = Record<string, FocusItem[]>;

const getAllFocusData = async (): Promise<FocusData> => {
  return (await getData(DataKeys.FocusData)) ?? {};
};

export const getFocusEntries = async (): Promise<FocusItem[]> => {
  try {
    const focusData = await getAllFocusData();
    return focusData[getFocusKey()] ?? [];
  } catch (error: Error) {
    console.warn('Failed to get focus entries - ', error.message);
    return [];
  }
};

export const initFocus = async (): Promise<Boolean> => {
  const hasFocusEntries = await containsKey(DataKeys.FocusData);

  if (!hasFocusEntries) {
    try {
      const dailyFocusKey = getFocusKey();
      await storeData(DataKeys.FocusData, {
        [dailyFocusKey]: [], 
      });
      return true;
    } catch (error) {
      console.warn('Fetching focus data error: ', error);
      return false;
    }
  } 

  return false;
};

export const addFocusItem = async (focusItem: FocusItem): Promise<FocusItem[]> => {
  // Keep every day's entries; only today's key is updated.
  const focusData = await getAllFocusData();
  const dailyFocusKey = getFocusKey();
  const focusEntries = [focusItem, ...(focusData[dailyFocusKey] ?? [])];

  await storeData(DataKeys.FocusData, {
    ...focusData,
    [dailyFocusKey]: focusEntries,
  });

  return focusEntries;
};

export const clearFocusEntries = async () => {
  await removeItem(DataKeys.FocusData);
};

