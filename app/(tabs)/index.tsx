import { ScrollView, Text, View, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useAppContext } from "@/lib/app-context";
import { Button } from "@/components/ui/button";

export default function HomeScreen() {
  const { state, isLoading } = useAppContext();
  const router = useRouter();

  const totalMaterials = state.materials.length;
  const totalRecipes = state.recipes.length;
  const totalCost = state.recipes.reduce((sum, r) => sum + r.totalCost, 0);

  const recentRecipes = state.recipes.slice(-3).reverse();

  if (isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-muted">載入中...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {/* 標題 */}
        <View className="px-4 py-6">
          <Text className="text-3xl font-bold text-foreground">製造成本計算器</Text>
          <Text className="text-sm text-muted mt-1">追蹤您的產品成本</Text>
        </View>

        {/* 統計卡片 */}
        <View className="px-4 gap-3 mb-6">
          <View className="flex-row gap-3">
            <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
              <Text className="text-xs text-muted mb-1">原料數量</Text>
              <Text className="text-2xl font-bold text-primary">{totalMaterials}</Text>
            </View>
            <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
              <Text className="text-xs text-muted mb-1">配方數量</Text>
              <Text className="text-2xl font-bold text-primary">{totalRecipes}</Text>
            </View>
          </View>
          <View className="bg-surface rounded-lg p-4 border border-border">
            <Text className="text-xs text-muted mb-1">總成本</Text>
            <Text className="text-2xl font-bold text-primary">${totalCost.toFixed(2)}</Text>
          </View>
        </View>

        {/* 快速操作 */}
        <View className="px-4 mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">快速操作</Text>
          <View className="gap-3">
            <Button
              label="+ 新增原料"
              onPress={() => router.push("/materials")}
              variant="add"
              size="xlarge"
              icon="add-circle"
              fullWidth
              isAccent={true}
              textClassName="tracking-wide"
            />
            <Button
              label="+ 新增配方"
              onPress={() => router.push("/recipes")}
              variant="add"
              size="xlarge"
              icon="add-circle"
              fullWidth
              isAccent={true}
              textClassName="tracking-wide"
            />
            <Button
              label="檢視分析"
              onPress={() => router.push("/analysis")}
              variant="primary"
              size="large"
              icon="analytics"
              fullWidth
            />
          </View>
        </View>

        {/* 最近配方 */}
        {recentRecipes.length > 0 && (
          <View className="px-4 pb-6">
            <Text className="text-lg font-semibold text-foreground mb-3">最近配方</Text>
            <FlatList
              data={recentRecipes}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <View className="bg-surface rounded-lg p-4 mb-3 border border-border">
                  <Text className="text-base font-semibold text-foreground">{item.name}</Text>
                  <Text className="text-sm text-muted mt-2">
                    {item.outputQuantity} {item.outputUnit} | ${item.totalCost.toFixed(2)}
                  </Text>
                  <Text className="text-sm font-semibold text-primary mt-1">
                    單位成本: ${item.unitCost.toFixed(2)}
                  </Text>
                </View>
              )}
            />
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
