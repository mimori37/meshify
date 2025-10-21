/**
 * レシピのカテゴリ
 */
export type Category = '主食' | '主菜' | '副菜' | '汁物' | 'デザート';

/**
 * ソート基準
 */
export type OrderBy = 'id' | 'name' | 'calories' | 'cookingTime';

/**
 * ソート順
 */
export type Order = 'asc' | 'desc';

/**
 * 栄養情報
 */
export interface Nutrition {
  /** カロリー (kcal) - レシピ全体 */
  calories: number;
  /** タンパク質 (g) - レシピ全体 */
  protein: number;
  /** 脂質 (g) - レシピ全体 */
  fat: number;
  /** 炭水化物 (g) - レシピ全体 */
  carbohydrates: number;
  /** 糖質 (g) - レシピ全体 */
  sugar: number;
  /** 食物繊維 (g) - レシピ全体 */
  fiber: number;
}

/**
 * レシピの材料
 */
export interface RecipeIngredient {
  /** 材料名 */
  name: string;
  /** 分量（例: "200g", "大さじ1", "適量"） */
  amount: string;
  /** 補足説明（例: "皮を取り除く"） */
  notes?: string;
}

/**
 * 調理手順
 */
export interface Step {
  /** 手順番号（1から始まる） */
  order: number;
  /** 手順の説明 */
  description: string;
}

/**
 * レシピ
 */
export interface Recipe {
  /** レシピID（一意） */
  id: string;
  /** 料理名 */
  name: string;
  /** 説明文 */
  description: string;
  /** 何人分か */
  servings: number;
  /** 調理時間（分） */
  cookingTime: number;
  /** カテゴリ */
  category: Category;
  /** タグ（例: ["時短", "高タンパク", "低カロリー"]） */
  tags: string[];
  /** 材料リスト */
  ingredients: RecipeIngredient[];
  /** 調理手順 */
  steps: Step[];
  /** 栄養情報（レシピ全体） */
  nutrition: Nutrition;
  /** 画像URL（オプショナル） */
  imageUrl?: string;
}

/**
 * 献立提案の入力パラメータ
 */
export interface MealPlannerInput {
  /** カロリー上限 (kcal) */
  maxCalories: number;
  /** 調理時間上限（分） */
  maxCookingTime: number;
  /** 含めたいカテゴリ（指定しない場合は全カテゴリ対象） */
  includeCategories?: Category[];
  /** 除外したいカテゴリ */
  excludeCategories?: Category[];
  /** 含めたいタグ（いずれかのタグを持つレシピを優先） */
  includeTags?: string[];
  /** 除外したいタグ */
  excludeTags?: string[];
  /** 最適化モード: true=最も最適な献立のみ, false=上位からランダム（デフォルト: false） */
  useStrictOptimization?: boolean;
}

/**
 * 献立提案の結果
 */
export interface MealPlannerResult {
  /** 選択されたレシピのIDリスト */
  recipeIds: string[];
  /** 選択されたレシピリスト */
  recipes: Recipe[];
  /** 合計タンパク質量 (g) */
  totalProtein: number;
  /** 合計カロリー (kcal) */
  totalCalories: number;
  /** 合計調理時間（分） */
  totalCookingTime: number;
  /** 合計栄養情報 */
  totalNutrition: Nutrition;
}

/**
 * 1人分の栄養情報を計算
 */
export function getNutritionPerServing(
  nutrition: Nutrition,
  servings: number
): Nutrition {
  return {
    calories: Math.round(nutrition.calories / servings),
    protein: Math.round((nutrition.protein / servings) * 10) / 10,
    fat: Math.round((nutrition.fat / servings) * 10) / 10,
    carbohydrates: Math.round((nutrition.carbohydrates / servings) * 10) / 10,
    sugar: Math.round((nutrition.sugar / servings) * 10) / 10,
    fiber: Math.round((nutrition.fiber / servings) * 10) / 10,
  };
}
