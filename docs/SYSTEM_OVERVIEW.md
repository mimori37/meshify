# レシピ管理システム - システム概要

## プロジェクト概要

栄養とタイムマネジメントをサポートするスマート献立プランナーです。カロリーと調理時間の制約下で、タンパク質を最大化する献立を自動提案します。

### 主な機能

1. **レシピ一覧・詳細表示**
   - 7種類のサンプルレシピ
   - カロリー、調理時間、料理名でのソート機能
   - 詳細な栄養情報の表示

2. **献立提案機能**
   - カロリーと調理時間の制約を設定
   - タンパク質を最大化する最適な献立を自動生成
   - 3次元動的計画法による最適解の計算

3. **レスポンシブデザイン**
   - スマートフォン、タブレット、デスクトップに対応
   - 料理中でも見やすいモバイルフレンドリーなUI

## 技術スタック

### フロントエンド
- **Next.js 15** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS**

### コアロジック
- **マージソート** (標準ライブラリ不使用)
- **3次元動的計画法** (ナップサック問題)

## データ構造設計

### Recipe型
```typescript
interface Recipe {
  id: string;                  // 一意のID
  name: string;                // 料理名
  description: string;         // 説明
  servings: number;            // 人数
  cookingTime: number;         // 調理時間（分）
  category: Category;          // カテゴリ
  tags: string[];              // タグ
  ingredients: RecipeIngredient[];
  steps: Step[];
  nutrition: Nutrition;
  imageUrl?: string;
}
```

### Nutrition型
```typescript
interface Nutrition {
  calories: number;            // カロリー (kcal)
  protein: number;             // タンパク質 (g)
  fat: number;                 // 脂質 (g)
  carbohydrates: number;       // 炭水化物 (g)
  sugar: number;               // 糖質 (g)
  fiber: number;               // 食物繊維 (g)
}
```

## アルゴリズム

### 1. ソートアルゴリズム (lib/core/sort.ts)

**実装:** マージソート
- **計算量:** O(n log n)
- **安定性:** 安定ソート
- **特徴:**
  - 標準ライブラリを使用せず、スクラッチで実装
  - 日本語の文字列比較にも対応

### 2. ナップサック問題 (lib/core/knapsack.ts)

**実装:** 3次元動的計画法
- **計算量:** O(N × C × T)
  - N: レシピ数
  - C: カロリー上限
  - T: 調理時間上限
- **特徴:**
  - 2つの制約（カロリー・時間）下でタンパク質を最大化
  - バックトラックによる選択レシピの復元
  - カテゴリ・タグによるフィルタリング機能

## プロジェクト構造

```
every/
├── app/                      # Next.js App Router
│   ├── layout.tsx
│   ├── page.tsx             # ホーム
│   ├── recipes/
│   │   ├── page.tsx         # レシピ一覧
│   │   └── [id]/page.tsx    # レシピ詳細
│   └── meal-planner/
│       └── page.tsx         # 献立提案
├── components/              # React コンポーネント
│   └── Navigation.tsx
├── lib/
│   ├── types/
│   │   └── recipe.ts        # 型定義
│   ├── data/
│   │   └── recipes.json     # サンプルデータ
│   └── core/
│       ├── sort.ts          # ソートアルゴリズム
│       ├── knapsack.ts      # ナップサック問題
│       └── test.ts          # テストスクリプト
└── docs/                    # ドキュメント
```

## 実行方法

### 1. 依存関係のインストール
```bash
npm install
```

### 2. 開発サーバーの起動
```bash
npm run dev
```

ブラウザで http://localhost:3000 にアクセス

### 3. コアロジックのテスト実行
```bash
npx tsx lib/core/test.ts
```

### 4. ビルド
```bash
npm run build
npm start
```

## テスト結果

### ソートアルゴリズム
- ✅ カロリー昇順/降順
- ✅ 調理時間昇順
- ✅ 料理名昇順（日本語対応）

### ナップサック問題
- ✅ 基本テスト: タンパク質80g（最適解）
- ✅ カテゴリフィルタ
- ✅ タグフィルタ
- ✅ 解なしケース

## サンプルデータ

7種類のレシピを用意：
1. 本格スパイスカレー (800kcal, 60分, 50g)
2. 時短ヘルシーカレー (450kcal, 20分, 35g)
3. 玄米ご飯 (520kcal, 50分, 12g)
4. 鶏胸肉のソテー (280kcal, 15分, 45g)
5. 豆腐とわかめの味噌汁 (120kcal, 10分, 10g)
6. ほうれん草のごま和え (90kcal, 10分, 5g)
7. ギリシャヨーグルトとベリー (180kcal, 5分, 15g)
