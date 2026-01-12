/**
 * 產品配方頁面
 * 顯示產品配方列表、新增、編輯、刪除配方
 */

import { FlatList, Text, TextInput, View, Alert, ScrollView } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAppContext } from "@/lib/app-context";
import { useState } from "react";
import { Recipe, RecipeIngredient } from "@/lib/types";
import { validateRecipe } from "@/lib/cost-calculator";
import { cn } from "@/lib/utils";
import { useColors } from "@/hooks/use-colors";
import { Button, ButtonGroup } from "@/components/ui/button";

export default function RecipesScreen() {
  const { state, addRecipe, updateRecipe, deleteRecipe } = useAppContext();
  const colors = useColors();
  const [searchText, setSearchText] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Recipe>>({
    name: "",
    outputQuantity: 1,
    outputUnit: "個",
    ingredients: [],
  });

  const filteredRecipes = state.recipes.filter((r) =>
    r.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleAddRecipe = () => {
    const errors = validateRecipe(formData);
    if (errors.length > 0) {
      Alert.alert("驗證錯誤", errors.join("\n"));
      return;
    }

    if (editingId) {
      updateRecipe(editingId, {
        name: formData.name!,
        outputQuantity: formData.outputQuantity!,
        outputUnit: formData.outputUnit!,
        ingredients: formData.ingredients!,
      });
    } else {
      addRecipe({
        name: formData.name!,
        outputQuantity: formData.outputQuantity!,
        outputUnit: formData.outputUnit!,
        ingredients: formData.ingredients!,
      });
    }

    setShowForm(false);
    setEditingId(null);
    setFormData({ name: "", outputQuantity: 1, outputUnit: "個", ingredients: [] });
  };

  const handleEdit = (recipe: Recipe) => {
    setFormData(recipe);
    setEditingId(recipe.id);
    setShowForm(true);
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert("刪除配方", `確定要刪除「${name}」嗎？`, [
      { text: "取消", onPress: () => {} },
      {
        text: "刪除",
        onPress: () => deleteRecipe(id),
        style: "destructive",
      },
    ]);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ name: "", outputQuantity: 1, outputUnit: "個", ingredients: [] });
  };

  const handleAddIngredient = () => {
    const newIngredients = [...(formData.ingredients || [])];
    newIngredients.push({ materialId: "", quantity: 0 });
    setFormData({ ...formData, ingredients: newIngredients });
  };

  const handleRemoveIngredient = (index: number) => {
    const newIngredients = [...(formData.ingredients || [])];
    newIngredients.splice(index, 1);
    setFormData({ ...formData, ingredients: newIngredients });
  };

  const handleUpdateIngredient = (index: number, ingredient: RecipeIngredient) => {
    const newIngredients = [...(formData.ingredients || [])];
    newIngredients[index] = ingredient;
    setFormData({ ...formData, ingredients: newIngredients });
  };

  const getIngredientSubtotal = (materialId: string, quantity: number) => {
    const material = state.materials.find((m) => m.id === materialId);
    return material ? material.unitPrice * quantity : 0;
  };

  return (
    <ScreenContainer className="p-0">
      {/* 搜尋欄 */}
      <View className="px-4 py-3 border-b border-border">
        <TextInput
          placeholder="搜尋配方..."
          value={searchText}
          onChangeText={setSearchText}
          className="px-3 py-2 bg-surface rounded-lg text-foreground"
          placeholderTextColor={colors.muted}
        />
      </View>

      {/* 配方列表 */}
      <FlatList
        data={filteredRecipes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, flexGrow: 1 }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center">
            <Text className="text-muted text-center">
              {searchText ? "找不到符合的配方" : "還沒有配方\n點擊下方按鈕新增"}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View className="bg-surface rounded-lg p-4 mb-3 border border-border">
            <View className="mb-3">
              <Text className="text-lg font-semibold text-foreground">{item.name}</Text>
              <Text className="text-sm text-muted mt-2">
                產出: {item.outputQuantity} {item.outputUnit}
              </Text>
              <Text className="text-sm text-muted">
                原料數: {item.ingredients.length} | 總成本: ${item.totalCost.toFixed(2)}
              </Text>
              <Text className="text-sm font-semibold text-primary mt-2">
                單位成本: ${item.unitCost.toFixed(2)}
              </Text>
            </View>
            <View className="flex-row gap-2">
              <Button
                label="編輯"
                onPress={() => handleEdit(item)}
                variant="secondary"
                size="small"
                icon="edit"
                fullWidth
              />
              <Button
                label="刪除"
                onPress={() => handleDelete(item.id, item.name)}
                variant="danger"
                size="small"
                icon="delete"
                fullWidth
              />
            </View>
          </View>
        )}
      />

      {/* 新增按鈕 */}
      {!showForm && (
        <View className="px-4 py-4 border-t border-border bg-surface">
          <Button
            label="+ 新增配方"
            onPress={() => setShowForm(true)}
            variant="add"
            size="xlarge"
            icon="add-circle"
            fullWidth
            isAccent={true}
            textClassName="tracking-wide"
          />
        </View>
      )}

      {/* 新增/編輯表單 */}
      {showForm && (
        <ScrollView className="px-4 py-4 border-t border-border bg-surface">
          <Text className="text-lg font-semibold text-foreground mb-4">
            {editingId ? "編輯配方" : "新增配方"}
          </Text>

          <View className="mb-4">
            <Text className="text-sm font-medium text-foreground mb-2">產品名稱</Text>
            <TextInput
              placeholder="例: 巧克力蛋糕"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              className="px-3 py-2 bg-background border border-border rounded-lg text-foreground"
              placeholderTextColor={colors.muted}
            />
          </View>

          <View className="flex-row gap-3 mb-4">
            <View className="flex-1">
              <Text className="text-sm font-medium text-foreground mb-2">產出數量</Text>
              <TextInput
                placeholder="1"
                value={formData.outputQuantity?.toString()}
                onChangeText={(text) =>
                  setFormData({ ...formData, outputQuantity: parseFloat(text) || 0 })
                }
                keyboardType="decimal-pad"
                className="px-3 py-2 bg-background border border-border rounded-lg text-foreground"
                placeholderTextColor={colors.muted}
              />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-medium text-foreground mb-2">單位</Text>
              <TextInput
                placeholder="個"
                value={formData.outputUnit}
                onChangeText={(text) => setFormData({ ...formData, outputUnit: text })}
                className="px-3 py-2 bg-background border border-border rounded-lg text-foreground"
                placeholderTextColor={colors.muted}
              />
            </View>
          </View>

          <View className="mb-4">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-sm font-medium text-foreground">原料清單</Text>
              <Button
                label="+ 新增原料"
                onPress={handleAddIngredient}
                variant="secondary"
                size="small"
                icon="add"
              />
            </View>

            {(formData.ingredients || []).map((ingredient, index) => (
              <View key={index} className="mb-3 p-3 bg-background rounded-lg border border-border">
                <View className="mb-2">
                  <Text className="text-xs text-muted mb-1">原料</Text>
                  <View className="flex-row gap-2">
                    {state.materials.length === 0 ? (
                      <Text className="text-sm text-error">請先新增原料</Text>
                    ) : (
                      <View className="flex-1">
                        <Text className="text-sm text-foreground">
                          {state.materials.find((m) => m.id === ingredient.materialId)?.name ||
                            "選擇原料"}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                <View className="mb-2">
                  <Text className="text-xs text-muted mb-1">用量</Text>
                  <TextInput
                    placeholder="0"
                    value={ingredient.quantity?.toString()}
                    onChangeText={(text) =>
                      handleUpdateIngredient(index, {
                        ...ingredient,
                        quantity: parseFloat(text) || 0,
                      })
                    }
                    keyboardType="decimal-pad"
                    className="px-3 py-2 bg-background border border-border rounded-lg text-foreground"
                    placeholderTextColor={colors.muted}
                  />
                </View>

                <View className="flex-row justify-between items-center">
                  <Text className="text-xs text-muted">
                    小計: $
                    {getIngredientSubtotal(ingredient.materialId, ingredient.quantity).toFixed(
                      2
                    )}
                  </Text>
                  <Button
                    label="移除"
                    onPress={() => handleRemoveIngredient(index)}
                    variant="danger"
                    size="small"
                    icon="delete"
                  />
                </View>
              </View>
            ))}
          </View>

          <ButtonGroup
            buttons={[
              {
                label: "取消",
                onPress: handleCancel,
                variant: "secondary",
                icon: "close",
              },
              {
                label: editingId ? "更新" : "新增",
                onPress: handleAddRecipe,
                variant: "primary",
                icon: "check-circle",
              },
            ]}
            layout="horizontal"
            fullWidth
          />
        </ScrollView>
      )}
    </ScreenContainer>
  );
}
