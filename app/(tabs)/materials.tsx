/**
 * 原料管理頁面
 * 顯示原料列表、新增、編輯、刪除原料
 */

import { FlatList, Text, TextInput, View, Alert, ScrollView } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAppContext } from "@/lib/app-context";
import { useState } from "react";
import { Material, MaterialUnit } from "@/lib/types";
import { validateMaterial } from "@/lib/cost-calculator";
import { cn } from "@/lib/utils";
import { useColors } from "@/hooks/use-colors";
import { Button, IconButton, ButtonGroup } from "@/components/ui/button";

const UNIT_OPTIONS: MaterialUnit[] = ["kg", "g", "L", "mL", "piece", "dozen", "box"];

export default function MaterialsScreen() {
  const { state, addMaterial, updateMaterial, deleteMaterial } = useAppContext();
  const colors = useColors();
  const [searchText, setSearchText] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Material>>({
    name: "",
    unit: "kg",
    unitPrice: 0,
  });

  const filteredMaterials = state.materials.filter((m) =>
    m.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleAddMaterial = () => {
    const errors = validateMaterial(formData);
    if (errors.length > 0) {
      Alert.alert("驗證錯誤", errors.join("\n"));
      return;
    }

    if (editingId) {
      updateMaterial(editingId, {
        name: formData.name!,
        unit: formData.unit as MaterialUnit,
        unitPrice: formData.unitPrice!,
      });
    } else {
      addMaterial({
        name: formData.name!,
        unit: formData.unit as MaterialUnit,
        unitPrice: formData.unitPrice!,
      });
    }

    setShowForm(false);
    setEditingId(null);
    setFormData({ name: "", unit: "kg", unitPrice: 0 });
  };

  const handleEdit = (material: Material) => {
    setFormData(material);
    setEditingId(material.id);
    setShowForm(true);
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert("刪除原料", `確定要刪除「${name}」嗎？`, [
      { text: "取消", onPress: () => {} },
      {
        text: "刪除",
        onPress: () => deleteMaterial(id),
        style: "destructive",
      },
    ]);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ name: "", unit: "kg", unitPrice: 0 });
  };

  return (
    <ScreenContainer className="p-0">
      {/* 搜尋欄 */}
      <View className="px-4 py-3 border-b border-border">
        <TextInput
          placeholder="搜尋原料..."
          value={searchText}
          onChangeText={setSearchText}
          className="px-3 py-2 bg-surface rounded-lg text-foreground"
          placeholderTextColor={colors.muted}
        />
      </View>

      {/* 原料列表 */}
      <FlatList
        data={filteredMaterials}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, flexGrow: 1 }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center">
            <Text className="text-muted text-center">
              {searchText ? "找不到符合的原料" : "還沒有原料\n點擊下方按鈕新增"}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View className="bg-surface rounded-lg p-4 mb-3 border border-border">
            <View className="flex-row justify-between items-start mb-3">
              <View className="flex-1">
                <Text className="text-lg font-semibold text-foreground">{item.name}</Text>
                <Text className="text-sm text-muted mt-2">
                  單位: {item.unit} | 單價: ${item.unitPrice.toFixed(2)}
                </Text>
              </View>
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
            label="+ 新增原料"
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
            {editingId ? "編輯原料" : "新增原料"}
          </Text>

          <View className="mb-4">
            <Text className="text-sm font-medium text-foreground mb-2">原料名稱</Text>
            <TextInput
              placeholder="例: 麵粉"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              className="px-3 py-2 bg-background border border-border rounded-lg text-foreground"
              placeholderTextColor={colors.muted}
            />
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-foreground mb-2">單位</Text>
            <View className="flex-row flex-wrap gap-2">
              {UNIT_OPTIONS.map((unit) => (
                <Button
                  key={unit}
                  label={unit}
                  onPress={() => setFormData({ ...formData, unit })}
                  variant={formData.unit === unit ? "primary" : "secondary"}
                  size="small"
                />
              ))}
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-sm font-medium text-foreground mb-2">單價</Text>
            <TextInput
              placeholder="0.00"
              value={formData.unitPrice?.toString()}
              onChangeText={(text) =>
                setFormData({ ...formData, unitPrice: parseFloat(text) || 0 })
              }
              keyboardType="decimal-pad"
              className="px-3 py-2 bg-background border border-border rounded-lg text-foreground"
              placeholderTextColor={colors.muted}
            />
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
                onPress: handleAddMaterial,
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
