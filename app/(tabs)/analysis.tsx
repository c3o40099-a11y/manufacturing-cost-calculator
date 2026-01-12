/**
 * 成本分析頁面
 * 顯示產品成本分解與報表匯出
 */

import { FlatList, Text, View, ScrollView, Share, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAppContext } from "@/lib/app-context";
import { useState } from "react";
import { generateCostAnalysis } from "@/lib/cost-calculator";
import { generateCostReportCSV, generateCostReportJSON } from "@/lib/report-exporter";
import * as FileSystem from "expo-file-system/legacy";
import { Button } from "@/components/ui/button";

export default function AnalysisScreen() {
  const { state } = useAppContext();
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);

  const selectedRecipe = state.recipes.find((r) => r.id === selectedRecipeId);
  const analysis = selectedRecipe ? generateCostAnalysis(selectedRecipe, state.materials) : null;

  const handleExportCSV = async () => {
    if (!analysis) return;

    try {
      const csv = generateCostReportCSV(analysis);
      const filename = `${analysis.recipeName}_成本報表_${new Date().getTime()}.csv`;
      const filepath = `${FileSystem.documentDirectory}${filename}`;

      await FileSystem.writeAsStringAsync(filepath, csv);

      await Share.share({
        url: filepath,
        title: `${analysis.recipeName} 成本報表`,
      });
    } catch (error) {
      Alert.alert("匯出失敗", "無法匯出 CSV 檔案");
    }
  };

  const handleExportJSON = async () => {
    if (!analysis) return;

    try {
      const json = generateCostReportJSON(analysis);
      const filename = `${analysis.recipeName}_成本報表_${new Date().getTime()}.json`;
      const filepath = `${FileSystem.documentDirectory}${filename}`;

      await FileSystem.writeAsStringAsync(filepath, json);

      await Share.share({
        url: filepath,
        title: `${analysis.recipeName} 成本報表`,
      });
    } catch (error) {
      Alert.alert("匯出失敗", "無法匯出 JSON 檔案");
    }
  };

  if (state.recipes.length === 0) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-muted text-center text-lg">
          還沒有配方{"\n"}請先在「配方」頁面建立配方
        </Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* 配方選擇 */}
        <View className="px-4 py-4 border-b border-border">
          <Text className="text-sm font-medium text-foreground mb-3">選擇產品</Text>
          <FlatList
            data={state.recipes}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
            renderItem={({ item }) => (
              <Button
                label={item.name}
                onPress={() => setSelectedRecipeId(item.id)}
                variant={selectedRecipeId === item.id ? "primary" : "secondary"}
                size="small"
              />
            )}
          />
        </View>

        {/* 成本分析結果 */}
        {analysis && (
          <View className="px-4 py-4 flex-1">
            {/* 成本摘要卡片 */}
            <View className="bg-surface rounded-lg p-4 mb-4 border border-border">
              <Text className="text-lg font-semibold text-foreground mb-4">成本摘要</Text>

              <View className="flex-row justify-between mb-4">
                <View className="flex-1 mr-3">
                  <Text className="text-xs text-muted mb-1">產出數量</Text>
                  <Text className="text-base font-semibold text-foreground">
                    {analysis.outputQuantity} {analysis.outputUnit}
                  </Text>
                </View>
                <View className="flex-1 mr-3">
                  <Text className="text-xs text-muted mb-1">總成本</Text>
                  <Text className="text-base font-semibold text-foreground">
                    ${analysis.totalCost.toFixed(2)}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-muted mb-1">單位成本</Text>
                  <Text className="text-base font-semibold text-primary">
                    ${analysis.unitCost.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>

            {/* 原料成本明細 */}
            <View className="mb-6">
              <Text className="text-lg font-semibold text-foreground mb-3">原料明細</Text>

              {analysis.ingredients.map((ingredient, index) => (
                <View key={index} className="bg-surface rounded-lg p-3 mb-2 border border-border">
                  <View className="flex-row justify-between items-start mb-2">
                    <View className="flex-1">
                      <Text className="text-base font-medium text-foreground">
                        {ingredient.materialName}
                      </Text>
                      <Text className="text-sm text-muted mt-1">
                        {ingredient.quantity} {ingredient.unit} × ${ingredient.unitPrice.toFixed(2)}
                      </Text>
                    </View>
                    <View className="items-end">
                      <Text className="text-base font-semibold text-foreground">
                        ${ingredient.subtotal.toFixed(2)}
                      </Text>
                      <Text className="text-sm text-primary mt-1">
                        {ingredient.percentage.toFixed(1)}%
                      </Text>
                    </View>
                  </View>

                  {/* 成本佔比條 */}
                  <View className="h-2 bg-border rounded-full overflow-hidden">
                    <View
                      style={{ width: `${ingredient.percentage}%` }}
                      className="h-full bg-primary"
                    />
                  </View>
                </View>
              ))}
            </View>

            {/* 匯出按鈕 */}
            <View className="gap-3 flex-row">
              <Button
                label="匯出 CSV"
                onPress={handleExportCSV}
                variant="add"
                size="large"
                icon="download"
                fullWidth
                isAccent={true}
                textClassName="tracking-wide"
              />
              <Button
                label="匯出 JSON"
                onPress={handleExportJSON}
                variant="add"
                size="large"
                icon="download"
                fullWidth
                isAccent={true}
                textClassName="tracking-wide"
              />
            </View>
          </View>
        )}

        {!analysis && selectedRecipeId && (
          <View className="flex-1 items-center justify-center px-4">
            <Text className="text-muted text-center">無法載入分析資料</Text>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
