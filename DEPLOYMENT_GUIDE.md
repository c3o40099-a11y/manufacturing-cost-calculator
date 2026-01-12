# GitHub Pages 自動部署設定指南

本指南將協助您設定 GitHub Actions，讓應用程式在每次推送程式碼時自動部署到 GitHub Pages。

## 步驟 1：啟用 GitHub Pages

1. 前往您的 GitHub 倉庫：https://github.com/c3o40099-a11y/manufacturing-cost-calculator
2. 點擊頂部的「Settings」標籤
3. 在左側選單中找到「Pages」
4. 在「Build and deployment」區域：
   - **Source**：選擇「GitHub Actions」
5. 保存設定

## 步驟 2：建立 GitHub Actions 工作流程

1. 在您的 GitHub 倉庫中，點擊「Add file」→「Create new file」
2. 檔案路徑輸入：`.github/workflows/deploy.yml`
3. 將以下內容貼上：

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches:
      - main
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '22'

      - name: Setup pnpm
        uses: pnpm/action-setup@v2
        with:
          version: 9

      - name: Install dependencies
        run: pnpm install

      - name: Build for web
        run: pnpm run build:web
        env:
          NODE_ENV: production

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

4. 點擊「Commit changes」
5. 在彈出視窗中，輸入提交訊息（例如：「Add GitHub Actions deployment workflow」）
6. 點擊「Commit changes」確認

## 步驟 3：觸發部署

工作流程檔案建立後，GitHub Actions 會自動開始構建和部署。您可以：

1. 前往倉庫的「Actions」標籤查看部署進度
2. 等待構建完成（通常需要 3-5 分鐘）
3. 部署完成後，前往「Settings」→「Pages」查看您的應用程式 URL

## 預期結果

部署成功後，您的應用程式將可透過以下 URL 存取：

```
https://c3o40099-a11y.github.io/manufacturing-cost-calculator/
```

## 後續推送

之後每次您推送程式碼到 `main` 分支時，GitHub Actions 會自動：
1. 構建應用程式
2. 部署到 GitHub Pages
3. 更新線上版本

## 疑難排解

### 如果構建失敗

1. 前往「Actions」標籤查看錯誤訊息
2. 確認 `package.json` 中有 `build:web` 腳本
3. 確認所有依賴都已正確安裝

### 如果頁面顯示 404

1. 確認 GitHub Pages 已啟用
2. 確認 Source 設定為「GitHub Actions」
3. 等待幾分鐘讓 DNS 生效

## 需要協助？

如有任何問題，請隨時聯繫我！
