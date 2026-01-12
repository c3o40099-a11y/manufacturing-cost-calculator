/**
 * 本地儲存管理服務
 * 使用 AsyncStorage 儲存原料與產品配方資料
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppData, Material, Recipe } from "./types";

const STORAGE_KEY = "manufacturing_cost_calculator_data";

/**
 * 初始化應用程式資料
 */
export async function initializeAppData(): Promise<AppData> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Failed to load app data:", error);
  }

  // 返回空資料結構
  return {
    materials: [],
    recipes: [],
  };
}

/**
 * 保存應用程式資料
 */
export async function saveAppData(data: AppData): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Failed to save app data:", error);
    throw error;
  }
}

/**
 * 清除所有資料
 */
export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Failed to clear app data:", error);
    throw error;
  }
}

/**
 * 匯出資料為 JSON 字符串
 */
export async function exportDataAsJSON(): Promise<string> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data || JSON.stringify({ materials: [], recipes: [] });
  } catch (error) {
    console.error("Failed to export data:", error);
    throw error;
  }
}

/**
 * 從 JSON 字符串匯入資料
 */
export async function importDataFromJSON(jsonString: string): Promise<void> {
  try {
    const data = JSON.parse(jsonString) as AppData;
    // 基本驗證
    if (!Array.isArray(data.materials) || !Array.isArray(data.recipes)) {
      throw new Error("Invalid data format");
    }
    await saveAppData(data);
  } catch (error) {
    console.error("Failed to import data:", error);
    throw error;
  }
}
