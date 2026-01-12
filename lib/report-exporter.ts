/**
 * 報表匯出工具
 * 支援 CSV 和 JSON 格式匯出
 */

import { CostAnalysis } from "./types";

/**
 * 生成 CSV 格式的成本報表
 */
export function generateCostReportCSV(analysis: CostAnalysis): string {
  const lines: string[] = [];

  // 標題
  lines.push(`製造成本報表 - ${analysis.recipeName}`);
  lines.push("");

  // 基本資訊
  lines.push("基本資訊");
  lines.push(`產品名稱,${analysis.recipeName}`);
  lines.push(`產出數量,${analysis.outputQuantity} ${analysis.outputUnit}`);
  lines.push(`總成本,${analysis.totalCost.toFixed(2)}`);
  lines.push(`單位成本,${analysis.unitCost.toFixed(2)}`);
  lines.push("");

  // 原料明細
  lines.push("原料明細");
  lines.push("原料名稱,用量,單位,單價,小計,佔比(%)");
  for (const ingredient of analysis.ingredients) {
    lines.push(
      `${ingredient.materialName},${ingredient.quantity},${ingredient.unit},${ingredient.unitPrice.toFixed(2)},${ingredient.subtotal.toFixed(2)},${ingredient.percentage.toFixed(2)}`
    );
  }
  lines.push("");

  // 生成時間
  lines.push(`生成時間,${new Date().toLocaleString("zh-TW")}`);

  return lines.join("\n");
}

/**
 * 生成 JSON 格式的成本報表
 */
export function generateCostReportJSON(analysis: CostAnalysis): string {
  const report = {
    title: "製造成本報表",
    generatedAt: new Date().toISOString(),
    recipe: {
      name: analysis.recipeName,
      outputQuantity: analysis.outputQuantity,
      outputUnit: analysis.outputUnit,
      totalCost: analysis.totalCost,
      unitCost: analysis.unitCost,
    },
    ingredients: analysis.ingredients.map((ing) => ({
      name: ing.materialName,
      quantity: ing.quantity,
      unit: ing.unit,
      unitPrice: ing.unitPrice,
      subtotal: ing.subtotal,
      percentageOfTotal: ing.percentage,
    })),
  };

  return JSON.stringify(report, null, 2);
}

/**
 * 生成多個配方的成本彙總報表
 */
export function generateMultipleRecipesReportCSV(analyses: CostAnalysis[]): string {
  const lines: string[] = [];

  lines.push("製造成本彙總報表");
  lines.push(`生成時間,${new Date().toLocaleString("zh-TW")}`);
  lines.push("");

  lines.push("配方彙總");
  lines.push("產品名稱,產出數量,單位,總成本,單位成本");

  for (const analysis of analyses) {
    lines.push(
      `${analysis.recipeName},${analysis.outputQuantity},${analysis.outputUnit},${analysis.totalCost.toFixed(2)},${analysis.unitCost.toFixed(2)}`
    );
  }

  lines.push("");
  lines.push(`總配方數,${analyses.length}`);
  lines.push(`總成本,${analyses.reduce((sum, a) => sum + a.totalCost, 0).toFixed(2)}`);

  return lines.join("\n");
}

/**
 * 生成 HTML 格式的成本報表（用於預覽）
 */
export function generateCostReportHTML(analysis: CostAnalysis): string {
  const ingredientRows = analysis.ingredients
    .map(
      (ing) => `
    <tr>
      <td>${ing.materialName}</td>
      <td class="text-right">${ing.quantity}</td>
      <td>${ing.unit}</td>
      <td class="text-right">$${ing.unitPrice.toFixed(2)}</td>
      <td class="text-right">$${ing.subtotal.toFixed(2)}</td>
      <td class="text-right">${ing.percentage.toFixed(2)}%</td>
    </tr>
  `
    )
    .join("");

  return `
<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>製造成本報表 - ${analysis.recipeName}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      padding: 20px;
      background: #f5f5f5;
    }
    .container {
      max-width: 900px;
      margin: 0 auto;
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    h1 {
      color: #333;
      margin-bottom: 10px;
    }
    .timestamp {
      color: #999;
      font-size: 14px;
      margin-bottom: 30px;
    }
    .summary {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    .summary-card {
      background: #f9f9f9;
      padding: 15px;
      border-radius: 6px;
      border-left: 4px solid #2563EB;
    }
    .summary-card label {
      display: block;
      color: #666;
      font-size: 12px;
      text-transform: uppercase;
      margin-bottom: 5px;
    }
    .summary-card .value {
      font-size: 24px;
      font-weight: bold;
      color: #333;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }
    th {
      background: #f0f0f0;
      padding: 12px;
      text-align: left;
      font-weight: 600;
      color: #333;
      border-bottom: 2px solid #ddd;
    }
    td {
      padding: 12px;
      border-bottom: 1px solid #eee;
    }
    .text-right {
      text-align: right;
    }
    tr:hover {
      background: #f9f9f9;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>製造成本報表</h1>
    <div class="timestamp">產品: ${analysis.recipeName} | 生成時間: ${new Date().toLocaleString("zh-TW")}</div>
    
    <div class="summary">
      <div class="summary-card">
        <label>產出數量</label>
        <div class="value">${analysis.outputQuantity} ${analysis.outputUnit}</div>
      </div>
      <div class="summary-card">
        <label>總成本</label>
        <div class="value">$${analysis.totalCost.toFixed(2)}</div>
      </div>
      <div class="summary-card">
        <label>單位成本</label>
        <div class="value">$${analysis.unitCost.toFixed(2)}</div>
      </div>
    </div>
    
    <h2>原料明細</h2>
    <table>
      <thead>
        <tr>
          <th>原料名稱</th>
          <th class="text-right">用量</th>
          <th>單位</th>
          <th class="text-right">單價</th>
          <th class="text-right">小計</th>
          <th class="text-right">佔比</th>
        </tr>
      </thead>
      <tbody>
        ${ingredientRows}
      </tbody>
    </table>
  </div>
</body>
</html>
  `;
}
