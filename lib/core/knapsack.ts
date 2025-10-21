import type {
  Recipe,
  MealPlannerInput,
  MealPlannerResult,
  Nutrition,
  Category,
} from '../types/recipe';

const HISTORY_STORAGE_KEY = 'mealPlannerHistory';
const MAX_HISTORY_SIZE = 10;
const RECENT_PENALTY_COUNT = 3; // 直近3回以内のレシピにペナルティ

/**
 * 献立提案の最適化（メイン関数）
 * カロリーと調理時間の制約下でタンパク質を最大化するレシピの組み合わせを選択
 * 履歴を考慮して代わり映えのある提案を生成
 *
 * @param allRecipes - 全レシピリスト
 * @param input - 献立提案の入力パラメータ
 * @returns 最適な献立提案の結果
 */
export function optimizeMealPlan(
  allRecipes: Recipe[],
  input: MealPlannerInput
): MealPlannerResult {
  // Step 1: フィルタリング（カテゴリ/タグによる絞り込み）
  const filteredRecipes = filterRecipes(allRecipes, input);

  // フィルタ後にレシピが0件の場合は空の結果を返す
  if (filteredRecipes.length === 0) {
    return createEmptyResult();
  }

  // カテゴリフィルタが指定されているかチェック
  const hasUserFilter =
    (input.includeCategories && input.includeCategories.length > 0) ||
    (input.excludeCategories && input.excludeCategories.length > 0) ||
    (input.includeTags && input.includeTags.length > 0) ||
    (input.excludeTags && input.excludeTags.length > 0);

  // Step 2: 履歴を読み込む
  // 厳密な最適化モードまたはフィルタ指定時は履歴を使用しない
  const useHistory = !input.useStrictOptimization && !hasUserFilter;
  const history = useHistory ? loadHistory() : [];

  // ランダム性を無効化するかどうか（厳密な最適化モードまたはフィルタ指定時）
  const disableRandomness = input.useStrictOptimization || hasUserFilter;

  // Step 3: 3次元ナップサック問題を解く
  const selectedRecipes = knapsack3DWithHistory(
    filteredRecipes,
    input.maxCalories,
    input.maxCookingTime,
    history,
    disableRandomness
  );

  // Step 4: 履歴を更新（履歴を使用している場合のみ）
  if (useHistory) {
    saveHistory(selectedRecipes.map((r) => r.id), history);
  }

  // Step 5: 結果を整形して返す
  return buildResult(selectedRecipes);
}

/**
 * 履歴を読み込む
 */
function loadHistory(): string[][] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

/**
 * 履歴を保存
 */
function saveHistory(newRecipeIds: string[], currentHistory: string[][]): void {
  if (typeof window === 'undefined') return;

  // 新しい提案を先頭に追加
  const updatedHistory = [newRecipeIds, ...currentHistory];

  // 最大サイズを超えた場合は古いものを削除
  if (updatedHistory.length > MAX_HISTORY_SIZE) {
    updatedHistory.splice(MAX_HISTORY_SIZE);
  }

  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updatedHistory));
}

/**
 * レシピをフィルタリング
 *
 * @param recipes - 全レシピ
 * @param input - フィルタ条件
 * @returns フィルタされたレシピ
 */
function filterRecipes(
  recipes: Recipe[],
  input: MealPlannerInput
): Recipe[] {
  return recipes.filter((recipe) => {
    // 1. 除外カテゴリチェック（最優先）
    if (
      input.excludeCategories &&
      input.excludeCategories.includes(recipe.category)
    ) {
      return false;
    }

    // 2. 含めたいカテゴリチェック
    if (
      input.includeCategories &&
      input.includeCategories.length > 0 &&
      !input.includeCategories.includes(recipe.category)
    ) {
      return false;
    }

    // 3. 除外タグチェック
    if (
      input.excludeTags &&
      input.excludeTags.some((tag) => recipe.tags.includes(tag))
    ) {
      return false;
    }

    // 4. 含めたいタグチェック（OR条件: いずれかのタグを持っていればOK）
    if (
      input.includeTags &&
      input.includeTags.length > 0 &&
      !input.includeTags.some((tag) => recipe.tags.includes(tag))
    ) {
      return false;
    }

    return true;
  });
}

/**
 * 3次元ナップサック問題を解く（動的計画法 + 履歴考慮 + ランダム性）
 * 2つの制約（カロリー・調理時間）下でタンパク質を最大化
 * 過去に提案されたレシピは優先度を下げる
 *
 * @param recipes - 候補レシピ（フィルタ済み）
 * @param maxCalories - カロリー上限
 * @param maxCookingTime - 調理時間上限（分）
 * @param history - 過去の提案履歴
 * @param disableRandomness - ランダム性を無効化（フィルタ指定時）
 * @returns 選択されたレシピのリスト
 */
function knapsack3DWithHistory(
  recipes: Recipe[],
  maxCalories: number,
  maxCookingTime: number,
  history: string[][],
  disableRandomness: boolean = false
): Recipe[] {
  const n = recipes.length;

  // エッジケース: レシピが0件
  if (n === 0) {
    return [];
  }

  // 最近使用されたレシピのIDセットを作成
  const recentRecipeIds = new Set<string>();
  for (let i = 0; i < Math.min(RECENT_PENALTY_COUNT, history.length); i++) {
    history[i].forEach((id) => recentRecipeIds.add(id));
  }

  // タンパク質量を調整（最近使用されたレシピはペナルティ）
  const adjustedRecipes = recipes.map((recipe) => {
    if (recentRecipeIds.has(recipe.id)) {
      // 最近使用されたレシピは70%のタンパク質として計算
      return {
        ...recipe,
        nutrition: {
          ...recipe.nutrition,
          protein: Math.floor(recipe.nutrition.protein * 0.7),
        },
      };
    }
    return recipe;
  });

  // DP配列の初期化
  const dp: number[][][] = Array(n + 1)
    .fill(null)
    .map(() =>
      Array(maxCalories + 1)
        .fill(null)
        .map(() => Array(maxCookingTime + 1).fill(0))
    );

  // DP遷移
  for (let i = 1; i <= n; i++) {
    const recipe = adjustedRecipes[i - 1];
    const recipeCal = recipe.nutrition.calories;
    const recipeTime = recipe.cookingTime;
    const recipeProtein = recipe.nutrition.protein;

    for (let cal = 0; cal <= maxCalories; cal++) {
      for (let time = 0; time <= maxCookingTime; time++) {
        // レシピiを選ばない場合
        dp[i][cal][time] = dp[i - 1][cal][time];

        // レシピiを選ぶ場合（制約を満たせば）
        if (cal >= recipeCal && time >= recipeTime) {
          const withRecipe =
            dp[i - 1][cal - recipeCal][time - recipeTime] + recipeProtein;

          dp[i][cal][time] = Math.max(dp[i][cal][time], withRecipe);
        }
      }
    }
  }

  // バックトラック: どのレシピを選んだか復元
  const selectedRecipes: Recipe[] = [];
  let cal = maxCalories;
  let time = maxCookingTime;

  for (let i = n; i > 0; i--) {
    const currentRecipe = adjustedRecipes[i - 1];
    const currentOriginal = recipes[i - 1];

    // 現在のレシピを選ぶことで最適解を達成できるかチェック
    const canSelectCurrent =
      cal >= currentRecipe.nutrition.calories &&
      time >= currentRecipe.cookingTime &&
      dp[i - 1][cal - currentRecipe.nutrition.calories][
        time - currentRecipe.cookingTime
      ] +
        currentRecipe.nutrition.protein ===
        dp[i][cal][time];

    if (canSelectCurrent) {
      if (disableRandomness) {
        // 厳密な最適化モード: 最初に見つかった最適解を使用
        selectedRecipes.push(currentOriginal);
        // DPテーブルと整合性を保つため、adjustedRecipesの値で制約を更新
        cal -= currentRecipe.nutrition.calories;
        time -= currentRecipe.cookingTime;
      } else {
        // ランダムモード: 同じスコアの候補からランダムに選ぶ
        const candidates: { original: Recipe; adjusted: Recipe }[] = [
          { original: currentOriginal, adjusted: currentRecipe },
        ];

        // 同じスコアになる他のレシピを探す
        for (let j = i - 1; j > 0; j--) {
          const otherRecipe = adjustedRecipes[j - 1];
          const otherOriginal = recipes[j - 1];

          if (
            cal >= otherRecipe.nutrition.calories &&
            time >= otherRecipe.cookingTime &&
            dp[j - 1][cal - otherRecipe.nutrition.calories][
              time - otherRecipe.cookingTime
            ] +
              otherRecipe.nutrition.protein ===
              dp[i][cal][time]
          ) {
            candidates.push({ original: otherOriginal, adjusted: otherRecipe });
          }
        }

        // ランダムに選択
        const selected =
          candidates[Math.floor(Math.random() * candidates.length)];

        selectedRecipes.push(selected.original);
        // DPテーブルと整合性を保つため、adjustedRecipesの値で制約を更新
        cal -= selected.adjusted.nutrition.calories;
        time -= selected.adjusted.cookingTime;
      }
    }
  }

  // 元の順序に戻す（バックトラックは逆順）
  return selectedRecipes.reverse();
}

/**
 * 空の結果を生成
 */
function createEmptyResult(): MealPlannerResult {
  return {
    recipeIds: [],
    recipes: [],
    totalProtein: 0,
    totalCalories: 0,
    totalCookingTime: 0,
    totalNutrition: {
      calories: 0,
      protein: 0,
      fat: 0,
      carbohydrates: 0,
      sugar: 0,
      fiber: 0,
    },
  };
}

/**
 * 結果を整形
 *
 * @param selectedRecipes - 選択されたレシピ
 * @returns 整形された結果
 */
function buildResult(selectedRecipes: Recipe[]): MealPlannerResult {
  const totalNutrition: Nutrition = {
    calories: 0,
    protein: 0,
    fat: 0,
    carbohydrates: 0,
    sugar: 0,
    fiber: 0,
  };

  let totalCookingTime = 0;

  for (const recipe of selectedRecipes) {
    totalNutrition.calories += recipe.nutrition.calories;
    totalNutrition.protein += recipe.nutrition.protein;
    totalNutrition.fat += recipe.nutrition.fat;
    totalNutrition.carbohydrates += recipe.nutrition.carbohydrates;
    totalNutrition.sugar += recipe.nutrition.sugar;
    totalNutrition.fiber += recipe.nutrition.fiber;
    totalCookingTime += recipe.cookingTime;
  }

  return {
    recipeIds: selectedRecipes.map((r) => r.id),
    recipes: selectedRecipes,
    totalProtein: totalNutrition.protein,
    totalCalories: totalNutrition.calories,
    totalCookingTime,
    totalNutrition,
  };
}
