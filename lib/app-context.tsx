/**
 * 應用程式全局狀態管理
 * 使用 React Context 管理原料、配方及成本計算
 */

import React, { createContext, useContext, useEffect, useReducer, ReactNode } from "react";
import { AppData, Material, Recipe, RecipeIngredient } from "./types";
import { initializeAppData, saveAppData } from "./storage";
import { calculateRecipeCost } from "./cost-calculator";

interface AppContextType {
  state: AppData;
  addMaterial: (material: Omit<Material, "id" | "createdAt">) => void;
  updateMaterial: (id: string, material: Omit<Material, "id" | "createdAt">) => void;
  deleteMaterial: (id: string) => void;
  addRecipe: (recipe: Omit<Recipe, "id" | "createdAt" | "totalCost" | "unitCost">) => void;
  updateRecipe: (id: string, recipe: Omit<Recipe, "id" | "createdAt" | "totalCost" | "unitCost">) => void;
  deleteRecipe: (id: string) => void;
  getMaterial: (id: string) => Material | undefined;
  getRecipe: (id: string) => Recipe | undefined;
  isLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

type AppAction =
  | { type: "INIT"; payload: AppData }
  | { type: "ADD_MATERIAL"; payload: Material }
  | { type: "UPDATE_MATERIAL"; payload: Material }
  | { type: "DELETE_MATERIAL"; payload: string }
  | { type: "ADD_RECIPE"; payload: Recipe }
  | { type: "UPDATE_RECIPE"; payload: Recipe }
  | { type: "DELETE_RECIPE"; payload: string };

function appReducer(state: AppData, action: AppAction): AppData {
  switch (action.type) {
    case "INIT":
      return action.payload;
    case "ADD_MATERIAL":
      return {
        ...state,
        materials: [...state.materials, action.payload],
      };
    case "UPDATE_MATERIAL":
      return {
        ...state,
        materials: state.materials.map((m) => (m.id === action.payload.id ? action.payload : m)),
      };
    case "DELETE_MATERIAL":
      return {
        ...state,
        materials: state.materials.filter((m) => m.id !== action.payload),
        // 刪除原料時，移除配方中包含該原料的項目
        recipes: state.recipes.map((r) => ({
          ...r,
          ingredients: r.ingredients.filter((i) => i.materialId !== action.payload),
        })),
      };
    case "ADD_RECIPE":
      return {
        ...state,
        recipes: [...state.recipes, action.payload],
      };
    case "UPDATE_RECIPE":
      return {
        ...state,
        recipes: state.recipes.map((r) => (r.id === action.payload.id ? action.payload : r)),
      };
    case "DELETE_RECIPE":
      return {
        ...state,
        recipes: state.recipes.filter((r) => r.id !== action.payload),
      };
    default:
      return state;
  }
}

/**
 * 應用程式資料提供者
 */
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, { materials: [], recipes: [] });
  const [isLoading, setIsLoading] = React.useState(true);

  // 初始化資料
  useEffect(() => {
    async function load() {
      try {
        const data = await initializeAppData();
        dispatch({ type: "INIT", payload: data });
      } catch (error) {
        console.error("Failed to initialize app data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  // 狀態變化時保存資料
  useEffect(() => {
    if (!isLoading) {
      saveAppData(state).catch((error) => {
        console.error("Failed to save app data:", error);
      });
    }
  }, [state, isLoading]);

  const addMaterial = (material: Omit<Material, "id" | "createdAt">) => {
    const newMaterial: Material = {
      ...material,
      id: `material_${Date.now()}_${Math.random()}`,
      createdAt: Date.now(),
    };
    dispatch({ type: "ADD_MATERIAL", payload: newMaterial });
  };

  const updateMaterial = (id: string, material: Omit<Material, "id" | "createdAt">) => {
    const existingMaterial = state.materials.find((m) => m.id === id);
    if (existingMaterial) {
      dispatch({
        type: "UPDATE_MATERIAL",
        payload: { ...material, id, createdAt: existingMaterial.createdAt },
      });
    }
  };

  const deleteMaterial = (id: string) => {
    dispatch({ type: "DELETE_MATERIAL", payload: id });
  };

  const addRecipe = (recipe: Omit<Recipe, "id" | "createdAt" | "totalCost" | "unitCost">) => {
    const { totalCost, unitCost } = calculateRecipeCost(recipe.ingredients, state.materials, recipe.outputQuantity);
    const newRecipe: Recipe = {
      ...recipe,
      id: `recipe_${Date.now()}_${Math.random()}`,
      createdAt: Date.now(),
      totalCost,
      unitCost,
    };
    dispatch({ type: "ADD_RECIPE", payload: newRecipe });
  };

  const updateRecipe = (id: string, recipe: Omit<Recipe, "id" | "createdAt" | "totalCost" | "unitCost">) => {
    const existingRecipe = state.recipes.find((r) => r.id === id);
    if (existingRecipe) {
      const { totalCost, unitCost } = calculateRecipeCost(recipe.ingredients, state.materials, recipe.outputQuantity);
      dispatch({
        type: "UPDATE_RECIPE",
        payload: {
          ...recipe,
          id,
          createdAt: existingRecipe.createdAt,
          totalCost,
          unitCost,
        },
      });
    }
  };

  const deleteRecipe = (id: string) => {
    dispatch({ type: "DELETE_RECIPE", payload: id });
  };

  const getMaterial = (id: string) => {
    return state.materials.find((m) => m.id === id);
  };

  const getRecipe = (id: string) => {
    return state.recipes.find((r) => r.id === id);
  };

  const value: AppContextType = {
    state,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    addRecipe,
    updateRecipe,
    deleteRecipe,
    getMaterial,
    getRecipe,
    isLoading,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/**
 * 使用應用程式上下文的 Hook
 */
export function useAppContext(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return context;
}
