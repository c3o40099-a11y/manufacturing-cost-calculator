# 製造成本計算器

一個專為產品製造設計的成本計算行動應用程式，協助您追蹤原料成本、建立產品配方，並生成詳細的成本分析報表。

## 功能特色

### 📦 原料管理
- 新增、編輯、刪除原料
- 設定原料單價與單位（公斤、公升、個等）
- 搜尋功能快速找到特定原料

### 🧪 產品配方
- 建立產品配方並選擇所需原料
- 設定每種原料的用量
- 自動計算配方總成本

### 📊 成本分析
- 視覺化成本分解（顯示每種原料的成本佔比）
- 匯出 CSV 或 JSON 格式報表
- 詳細的成本明細

### ⚙️ 資料管理
- 查看資料統計（原料數量、配方數量、總成本）
- 匯出全部資料備份
- 清除所有資料重新開始

## 技術架構

- **框架**：React Native + Expo SDK 54
- **UI 設計**：NativeWind (Tailwind CSS)
- **狀態管理**：React Context + useReducer
- **資料儲存**：AsyncStorage（本地持久化）
- **語言**：TypeScript
- **測試**：Vitest

## 快速開始

### 安裝依賴

```bash
pnpm install
```

### 啟動開發伺服器

```bash
pnpm dev
```

### 在手機上測試

1. 下載 Expo Go 應用程式（iOS 或 Android）
2. 掃描終端機顯示的 QR 碼
3. 應用程式將在您的手機上加載

### 在瀏覽器中測試

開發伺服器會自動在 `http://localhost:8081` 開啟網頁版本。

## 構建與部署

### 構建網頁版本

```bash
pnpm run build:web
```

### 部署到 GitHub Pages

請參閱 [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) 取得詳細的部署設定步驟。

## 使用指南

### 1. 新增原料

1. 點擊「原料」標籤
2. 點擊紅色的「+ 新增原料」按鈕
3. 輸入原料名稱、單價和單位
4. 點擊「保存」

### 2. 建立配方

1. 點擊「配方」標籤
2. 點擊紅色的「+ 新增配方」按鈕
3. 輸入產品名稱
4. 點擊「+ 新增原料」選擇原料並設定用量
5. 點擊「保存」

### 3. 查看成本分析

1. 點擊「分析」標籤
2. 選擇要分析的配方
3. 查看成本分解與佔比
4. 點擊「匯出 CSV」或「匯出 JSON」下載報表

## 專案結構

```
manufacturing-cost-calculator/
├── app/                      # 應用程式頁面
│   ├── (tabs)/              # 標籤頁面
│   │   ├── index.tsx        # 首頁
│   │   ├── materials.tsx    # 原料管理
│   │   ├── recipes.tsx      # 產品配方
│   │   ├── analysis.tsx     # 成本分析
│   │   └── settings.tsx     # 設定
│   └── _layout.tsx          # 根佈局
├── components/              # 可重用元件
│   └── ui/                  # UI 元件
│       └── button.tsx       # 按鈕元件
├── lib/                     # 核心邏輯
│   ├── types.ts            # 資料模型
│   ├── storage.ts          # 儲存管理
│   ├── cost-calculator.ts  # 成本計算引擎
│   ├── app-context.tsx     # 全局狀態管理
│   └── report-exporter.ts  # 報表匯出
├── assets/                  # 靜態資源
└── package.json            # 專案配置

```

## 測試

執行單元測試：

```bash
pnpm test
```

## 授權

本專案為私人專案。

## 聯絡方式

如有任何問題或建議，請透過 GitHub Issues 聯繫。
