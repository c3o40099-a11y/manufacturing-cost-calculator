/**
 * 成本計算引擎
 * 計算產品配方的成本
 */

import { CostAnalysis, Material, Recipe, RecipeIngredient } from "./types";

/**
 * 計算配方的總成本與單位成本
 * @param ingredients 配方中的原料列表
 * @param materials 所有原料資訊
 * @param outputQuantity 產出數量
 * @returns { totalCost, unitCost }
 */
export function calculateRecipeCost(
  ingredients: RecipeIngredient[],
  materials: Material[],
  outputQuantity: number
): { totalCost: number; unitCost: number } {
  let totalCost = 0;

  for (const ingredient of ingredients) {
    const material = materials.find((m) => m.id === ingredient.materialId);
    if (material) {
      const ingredientCost = ingredient.quantity * material.unitPrice;
      totalCost += ingredientCost;
    }
  }

  const unitCost = outputQuantity > 0 ? totalCost / outputQuantity : 0;

  return {
    totalCost: Math.round(totalCost * 100) / 100, // 四捨五入到小數點後兩位
    unitCost: Math.round(unitCost * 100) / 100,
  };
}

/**
 * 生成成本分析報告
 * @param recipe 產品配方
 * @param materials 所有原料資訊
 * @returns 成本分析結果
 */
export function generateCostAnalysis(
  recipe: Recipe,
  materials: Material[]
): CostAnalysis {
  const ingredientDetails = recipe.ingredients.map((ingredient) => {
    const material = materials.find((m) => m.id === ingredient.materialId);
    if (!material) {
      return {
        materialId: ingredient.materialId,
        materialName: "Unknown",
        quantity: ingredient.quantity,
        unit: "piece" as const,
        unitPrice: 0,
        subtotal: 0,
        percentage: 0,
      };
    }

    const subtotal = ingredient.quantity * material.unitPrice;
    const percentage = recipe.totalCost > 0 ? (subtotal / recipe.totalCost) * 100 : 0;

    return {
      materialId: material.id,
      materialName: material.name,
      quantity: ingredient.quantity,
      unit: material.unit,
      unitPrice: material.unitPrice,
      subtotal: Math.round(subtotal * 100) / 100,
      percentage: Math.round(percentage * 100) / 100,
    };
  });

  return {
    recipeId: recipe.id,
    recipeName: recipe.name,
    totalCost: recipe.totalCost,
    unitCost: recipe.unitCost,
    outputQuantity: recipe.outputQuantity,
    outputUnit: recipe.outputUnit,
    ingredients: ingredientDetails,
  };
}

/**
 * 驗證配方資料
 */
export function validateRecipe(recipe: Partial<Recipe>): string[] {
  const errors: string[] = [];

  if (!recipe.name || recipe.name.trim() === "") {
    errors.push("產品名稱不能為空");
  }

  if (!recipe.outputQuantity || recipe.outputQuantity <= 0) {
    errors.push("產出數量必須大於 0");
  }

  if (!recipe.outputUnit || recipe.outputUnit.trim() === "") {
    errors.push("產出單位不能為空");
  }

  if (!recipe.ingredients || recipe.ingredients.length === 0) {
    errors.push("配方必須至少包含一種原料");
  }

  return errors;
}

/**
 * 驗證原料資料
 */
export function validateMaterial(material: Partial<Material>): string[] {
  const errors: string[] = [];

  if (!material.name || material.name.trim() === "") {
    errors.push("原料名稱不能為空");
  }

  if (!material.unit) {
    errors.push("單位不能為空");
  }

  if (material.unitPrice === undefined || material.unitPrice < 0) {
    errors.push("單價必須為非負數");
  }

  return errors;
}
