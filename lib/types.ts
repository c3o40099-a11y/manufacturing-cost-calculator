/**
 * 資料模型定義
 * 用於原料、產品配方及成本計算
 */

export type MaterialUnit = "kg" | "g" | "L" | "mL" | "piece" | "dozen" | "box";

/**
 * 原料資料結構
 */
export interface Material {
  id: string;
  name: string;
  unit: MaterialUnit;
  unitPrice: number; // 單位價格
  createdAt: number; // 時間戳
}

/**
 * 配方中的原料項目
 */
export interface RecipeIngredient {
  materialId: string;
  quantity: number; // 用量
}

/**
 * 產品配方資料結構
 */
export interface Recipe {
  id: string;
  name: string;
  outputQuantity: number; // 產出數量
  outputUnit: string; // 產出單位（如「個」、「公斤」）
  ingredients: RecipeIngredient[];
  totalCost: number; // 總成本（自動計算）
  unitCost: number; // 單位成本（自動計算）
  createdAt: number; // 時間戳
}

/**
 * 成本分析結果
 */
export interface CostAnalysis {
  recipeId: string;
  recipeName: string;
  totalCost: number;
  unitCost: number;
  outputQuantity: number;
  outputUnit: string;
  ingredients: Array<{
    materialId: string;
    materialName: string;
    quantity: number;
    unit: MaterialUnit;
    unitPrice: number;
    subtotal: number;
    percentage: number; // 成本佔比（百分比）
  }>;
}

/**
 * 應用程式資料狀態
 */
export interface AppData {
  materials: Material[];
  recipes: Recipe[];
}
