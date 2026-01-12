/**
 * 設定頁面
 * 應用程式設定與資料管理
 */

import { Text, View, Alert, ScrollView } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAppContext } from "@/lib/app-context";
import { exportDataAsJSON, clearAllData } from "@/lib/storage";
import * as FileSystem from "expo-file-system/legacy";
import { Button, ButtonGroup } from "@/components/ui/button";

export default function SettingsScreen() {
  const { state } = useAppContext();

  const handleExportData = async () => {
    try {
      const jsonData = await exportDataAsJSON();
      const filename = `manufacturing_cost_data_${new Date().getTime()}.json`;
      const filepath = `${FileSystem.documentDirectory}${filename}`;

      await FileSystem.writeAsStringAsync(filepath, jsonData);

      Alert.alert("匯出成功", `資料已匯出至 ${filename}`);
    } catch (error) {
      Alert.alert("匯出失敗", "無法匯出資料");
    }
  };

  const handleImportData = async () => {
    Alert.alert("提示", "匯入功能需要在裝置上選擇 JSON 檔案。此功能在未來版本中將支援。");
  };

  const handleClearData = () => {
    Alert.alert(
      "清除所有資料",
      "確定要清除所有原料和配方嗎？此操作無法復原。",
      [
        { text: "取消", onPress: () => {} },
        {
          text: "清除",
          onPress: async () => {
            try {
              await clearAllData();
              Alert.alert("清除成功", "所有資料已清除");
            } catch (error) {
              Alert.alert("清除失敗", "無法清除資料");
            }
          },
          style: "destructive",
        },
      ]
    );
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16 }}>
        {/* 應用程式資訊 */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-4">應用程式資訊</Text>
          <View className="bg-surface rounded-lg p-4 border border-border">
            <View className="flex-row justify-between mb-3">
              <Text className="text-sm text-muted">應用程式名稱</Text>
              <Text className="text-sm font-medium text-foreground">製造成本計算器</Text>
            </View>
            <View className="flex-row justify-between mb-3">
              <Text className="text-sm text-muted">版本</Text>
              <Text className="text-sm font-medium text-foreground">1.0.0</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-muted">開發者</Text>
              <Text className="text-sm font-medium text-foreground">Manus</Text>
            </View>
          </View>
        </View>

        {/* 資料統計 */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-4">資料統計</Text>
          <View className="bg-surface rounded-lg p-4 border border-border">
            <View className="flex-row justify-between mb-3">
              <Text className="text-sm text-muted">原料數量</Text>
              <Text className="text-sm font-medium text-foreground">{state.materials.length}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-muted">配方數量</Text>
              <Text className="text-sm font-medium text-foreground">{state.recipes.length}</Text>
            </View>
          </View>
        </View>

        {/* 資料管理 */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-4">資料管理</Text>
          <View className="gap-3">
            <Button
              label="匯出全部資料"
              onPress={handleExportData}
              variant="add"
              size="xlarge"
              icon="download"
              fullWidth
              isAccent={true}
              textClassName="tracking-wide"
            />
            <Button
              label="匯入資料 (即將推出)"
              onPress={handleImportData}
              variant="secondary"
              size="large"
              icon="upload"
              fullWidth
              disabled
            />
            <Button
              label="清除所有資料"
              onPress={handleClearData}
              variant="danger"
              size="large"
              icon="delete"
              fullWidth
            />
          </View>
        </View>

        {/* 關於應用程式 */}
        <View>
          <Text className="text-lg font-semibold text-foreground mb-4">關於應用程式</Text>
          <View className="bg-surface rounded-lg p-4 border border-border">
            <Text className="text-sm text-muted leading-relaxed">
              製造成本計算器是一個協助製造商追蹤原料成本、計算產品製造成本的應用程式。
              {"\n\n"}
              功能包括：{"\n"}
              • 原料管理與單價設定{"\n"}
              • 產品配方建立與成本計算{"\n"}
              • 成本分析與報表匯出{"\n"}
              • 資料備份與還原
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
