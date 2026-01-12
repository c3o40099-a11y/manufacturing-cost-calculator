import { describe, it, expect } from "vitest";
import { calculateRecipeCost, generateCostAnalysis, validateRecipe, validateMaterial } from "./cost-calculator";
import { Material, Recipe, RecipeIngredient } from "./types";

describe("Cost Calculator", () => {
  describe("calculateRecipeCost", () => {
    it("should calculate total and unit cost correctly", () => {
      const materials: Material[] = [
        {
          id: "1",
          name: "麵粉",
          unit: "kg",
          unitPrice: 10,
          createdAt: Date.now(),
        },
        {
          id: "2",
          name: "糖",
          unit: "kg",
          unitPrice: 20,
          createdAt: Date.now(),
        },
      ];

      const ingredients: RecipeIngredient[] = [
        { materialId: "1", quantity: 2 }, // 2kg * 10 = 20
        { materialId: "2", quantity: 1 }, // 1kg * 20 = 20
      ];

      const result = calculateRecipeCost(ingredients, materials, 10);

      expect(result.totalCost).toBe(40);
      expect(result.unitCost).toBe(4);
    });

    it("should handle zero output quantity", () => {
      const materials: Material[] = [
        {
          id: "1",
          name: "麵粉",
          unit: "kg",
          unitPrice: 10,
          createdAt: Date.now(),
        },
      ];

      const ingredients: RecipeIngredient[] = [{ materialId: "1", quantity: 1 }];

      const result = calculateRecipeCost(ingredients, materials, 0);

      expect(result.totalCost).toBe(10);
      expect(result.unitCost).toBe(0);
    });

    it("should handle missing materials gracefully", () => {
      const materials: Material[] = [];

      const ingredients: RecipeIngredient[] = [{ materialId: "1", quantity: 1 }];

      const result = calculateRecipeCost(ingredients, materials, 10);

      expect(result.totalCost).toBe(0);
      expect(result.unitCost).toBe(0);
    });

    it("should round to 2 decimal places", () => {
      const materials: Material[] = [
        {
          id: "1",
          name: "麵粉",
          unit: "kg",
          unitPrice: 10.5,
          createdAt: Date.now(),
        },
      ];

      const ingredients: RecipeIngredient[] = [{ materialId: "1", quantity: 1.5 }];

      const result = calculateRecipeCost(ingredients, materials, 3);

      expect(result.totalCost).toBe(15.75);
      expect(result.unitCost).toBe(5.25);
    });
  });

  describe("generateCostAnalysis", () => {
    it("should generate correct cost analysis", () => {
      const materials: Material[] = [
        {
          id: "1",
          name: "麵粉",
          unit: "kg",
          unitPrice: 10,
          createdAt: Date.now(),
        },
        {
          id: "2",
          name: "糖",
          unit: "kg",
          unitPrice: 20,
          createdAt: Date.now(),
        },
      ];

      const recipe: Recipe = {
        id: "recipe1",
        name: "蛋糕",
        outputQuantity: 10,
        outputUnit: "個",
        ingredients: [
          { materialId: "1", quantity: 2 },
          { materialId: "2", quantity: 1 },
        ],
        totalCost: 40,
        unitCost: 4,
        createdAt: Date.now(),
      };

      const analysis = generateCostAnalysis(recipe, materials);

      expect(analysis.recipeName).toBe("蛋糕");
      expect(analysis.totalCost).toBe(40);
      expect(analysis.unitCost).toBe(4);
      expect(analysis.ingredients.length).toBe(2);
      expect(analysis.ingredients[0].percentage).toBe(50);
      expect(analysis.ingredients[1].percentage).toBe(50);
    });

    it("should handle zero total cost", () => {
      const materials: Material[] = [];

      const recipe: Recipe = {
        id: "recipe1",
        name: "蛋糕",
        outputQuantity: 10,
        outputUnit: "個",
        ingredients: [],
        totalCost: 0,
        unitCost: 0,
        createdAt: Date.now(),
      };

      const analysis = generateCostAnalysis(recipe, materials);

      expect(analysis.totalCost).toBe(0);
      expect(analysis.ingredients.length).toBe(0);
    });
  });

  describe("validateRecipe", () => {
    it("should validate recipe correctly", () => {
      const recipe = {
        name: "蛋糕",
        outputQuantity: 10,
        outputUnit: "個",
        ingredients: [{ materialId: "1", quantity: 1 }],
      };

      const errors = validateRecipe(recipe);

      expect(errors.length).toBe(0);
    });

    it("should return error for empty name", () => {
      const recipe = {
        name: "",
        outputQuantity: 10,
        outputUnit: "個",
        ingredients: [{ materialId: "1", quantity: 1 }],
      };

      const errors = validateRecipe(recipe);

      expect(errors).toContain("產品名稱不能為空");
    });

    it("should return error for invalid output quantity", () => {
      const recipe = {
        name: "蛋糕",
        outputQuantity: 0,
        outputUnit: "個",
        ingredients: [{ materialId: "1", quantity: 1 }],
      };

      const errors = validateRecipe(recipe);

      expect(errors).toContain("產出數量必須大於 0");
    });

    it("should return error for empty ingredients", () => {
      const recipe = {
        name: "蛋糕",
        outputQuantity: 10,
        outputUnit: "個",
        ingredients: [],
      };

      const errors = validateRecipe(recipe);

      expect(errors).toContain("配方必須至少包含一種原料");
    });
  });

  describe("validateMaterial", () => {
    it("should validate material correctly", () => {
      const material = {
        name: "麵粉",
        unit: "kg" as const,
        unitPrice: 10,
      };

      const errors = validateMaterial(material);

      expect(errors.length).toBe(0);
    });

    it("should return error for empty name", () => {
      const material = {
        name: "",
        unit: "kg" as const,
        unitPrice: 10,
      };

      const errors = validateMaterial(material);

      expect(errors).toContain("原料名稱不能為空");
    });

    it("should return error for negative price", () => {
      const material = {
        name: "麵粉",
        unit: "kg" as const,
        unitPrice: -10,
      };

      const errors = validateMaterial(material);

      expect(errors).toContain("單價必須為非負數");
    });
  });
});
