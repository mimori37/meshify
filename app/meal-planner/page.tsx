'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { optimizeMealPlan } from '@/lib/core/knapsack';
import type { Recipe, MealPlannerResult, Category } from '@/lib/types/recipe';
import recipesData from '@/lib/data/recipes.json';

const recipes = recipesData as Recipe[];
const STORAGE_KEY = 'mealPlannerResult';

export default function MealPlannerPage() {
  const [maxCalories, setMaxCalories] = useState(800);
  const [maxCookingTime, setMaxCookingTime] = useState(60);
  const [includeCategories, setIncludeCategories] = useState<Category[]>([]);
  const [useStrictOptimization, setUseStrictOptimization] = useState(false);
  const [result, setResult] = useState<MealPlannerResult | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  // モバイルデバイス判定
  useEffect(() => {
    const checkMobile = () => {
      const userAgent = navigator.userAgent.toLowerCase();
      const isMobileDevice =
        /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(
          userAgent
        ) || window.innerWidth < 768;
      setIsMobile(isMobileDevice);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // ページロード時に保存された結果を復元
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setResult(parsed);
      } catch (e) {
        console.error('Failed to parse saved result:', e);
      }
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const planResult = optimizeMealPlan(recipes, {
      maxCalories,
      maxCookingTime,
      includeCategories: includeCategories.length > 0 ? includeCategories : undefined,
      useStrictOptimization,
    });
    setResult(planResult);
    // LocalStorageに保存
    localStorage.setItem(STORAGE_KEY, JSON.stringify(planResult));

    // 結果までスムーズスクロール（モバイルデバイスのみ）
    if (isMobile) {
      setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 100);
    }
  };

  const toggleCategory = (category: Category) => {
    if (includeCategories.includes(category)) {
      setIncludeCategories(includeCategories.filter((c) => c !== category));
    } else {
      setIncludeCategories([...includeCategories, category]);
    }
  };

  const categories: Category[] = ['主食', '主菜', '副菜', '汁物', 'デザート'];

  return (
    <main className="min-h-screen py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 text-neutral-900 tracking-tight">
            献立提案
          </h1>
          <p className="text-neutral-600 text-lg">
            最適な献立をご提案します
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* 入力フォーム */}
          <div className="bg-white border border-neutral-200 p-8 rounded-lg">
            <h2 className="text-xl font-semibold text-neutral-900 mb-6">
              制約条件を入力
            </h2>

            {/* 最適化モード切り替え */}
            <div className="mb-6 p-4 bg-neutral-50 border border-neutral-200 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="text-sm font-medium text-neutral-900">
                    最適化モード
                  </div>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowTooltip(!showTooltip)}
                      onMouseEnter={() => setShowTooltip(true)}
                      onMouseLeave={() => setShowTooltip(false)}
                      className="inline-flex items-center justify-center w-5 h-5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 border border-neutral-300 rounded-full hover:border-neutral-400 transition-colors"
                    >
                      i
                    </button>
                    {showTooltip && (
                      <div className="absolute left-0 top-7 z-10 w-64 p-3 bg-neutral-900 text-white text-xs rounded-lg shadow-lg">
                        <p className="mb-2">
                          <strong>最適解のみ:</strong> タンパク質が最大になる献立のみを提案（履歴を無視、毎回同じ献立）
                        </p>
                        <p>
                          <strong>バリエーション重視:</strong> 最適に近い献立の中からランダムに選択（履歴を考慮して多様性を出す）
                        </p>
                        <div className="absolute -top-1 left-2 w-2 h-2 bg-neutral-900 transform rotate-45"></div>
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setUseStrictOptimization(!useStrictOptimization)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 ${
                    useStrictOptimization ? 'bg-neutral-900' : 'bg-neutral-300'
                  }`}
                  role="switch"
                  aria-checked={useStrictOptimization}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      useStrictOptimization ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setUseStrictOptimization(false)}
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    !useStrictOptimization
                      ? 'bg-neutral-900 text-white'
                      : 'bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  バリエーション重視
                </button>
                <button
                  type="button"
                  onClick={() => setUseStrictOptimization(true)}
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    useStrictOptimization
                      ? 'bg-neutral-900 text-white'
                      : 'bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  最適解のみ
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* カロリー上限 */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  カロリー上限: <span className="font-semibold text-neutral-900">{maxCalories}kcal</span>
                </label>
                <input
                  type="range"
                  min="200"
                  max="2000"
                  step="50"
                  value={maxCalories}
                  onChange={(e) => setMaxCalories(Number(e.target.value))}
                  className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-neutral-500 mt-1">
                  <span>200kcal</span>
                  <span>2000kcal</span>
                </div>
              </div>

              {/* 調理時間上限 */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  調理時間上限: <span className="font-semibold text-neutral-900">{maxCookingTime}分</span>
                </label>
                <input
                  type="range"
                  min="10"
                  max="120"
                  step="5"
                  value={maxCookingTime}
                  onChange={(e) => setMaxCookingTime(Number(e.target.value))}
                  className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-neutral-500 mt-1">
                  <span>10分</span>
                  <span>120分</span>
                </div>
              </div>

              {/* カテゴリフィルタ */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  含めたいカテゴリ（任意）
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => toggleCategory(category)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        includeCategories.includes(category)
                          ? 'bg-neutral-900 text-white'
                          : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
                {includeCategories.length === 0 && (
                  <p className="text-xs text-neutral-500 mt-2">
                    未選択の場合、全カテゴリが対象になります
                  </p>
                )}
              </div>

              {/* 提案ボタン */}
              <button
                type="submit"
                className="w-full px-6 py-3 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors font-medium"
              >
                献立を提案してもらう
              </button>
            </form>

          </div>

          {/* 結果表示 */}
          <div ref={resultRef} className="bg-white border border-neutral-200 p-8 rounded-lg">
            <h2 className="text-xl font-semibold text-neutral-900 mb-6">
              提案結果
            </h2>

            {result === null ? (
              <div className="text-center py-16 text-neutral-500">
                <p className="font-medium">制約条件を入力して、献立を提案してもらいましょう</p>
              </div>
            ) : result.recipes.length === 0 ? (
              <div className="text-center py-16 text-neutral-500">
                <p className="font-semibold mb-2">
                  条件に合うレシピが見つかりませんでした
                </p>
                <p className="text-sm">
                  制約を緩めてみてください
                </p>
              </div>
            ) : (
              <div>
                {/* サマリー */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="text-center p-3 bg-neutral-50 border border-neutral-200 rounded-lg">
                    <div className="text-xs text-neutral-600 mb-1">タンパク質</div>
                    <div className="text-xl sm:text-2xl font-bold text-neutral-900 break-words">
                      {result.totalProtein}g
                    </div>
                  </div>
                  <div className="text-center p-3 bg-neutral-50 border border-neutral-200 rounded-lg">
                    <div className="text-xs text-neutral-600 mb-1">カロリー</div>
                    <div className="text-xl sm:text-2xl font-bold text-neutral-900 break-words">
                      {result.totalCalories}
                      <span className="text-sm">kcal</span>
                    </div>
                  </div>
                  <div className="text-center p-3 bg-neutral-50 border border-neutral-200 rounded-lg">
                    <div className="text-xs text-neutral-600 mb-1">調理時間</div>
                    <div className="text-xl sm:text-2xl font-bold text-neutral-900 break-words">
                      {result.totalCookingTime}分
                    </div>
                  </div>
                </div>

                {/* レシピリスト */}
                <div className="space-y-3 mb-6">
                  {result.recipes.map((recipe) => (
                    <Link
                      key={recipe.id}
                      href={`/recipes/${recipe.id}?from=meal-planner`}
                      className="block border border-neutral-200 rounded-lg hover:border-neutral-900 hover:bg-neutral-50 transition-all overflow-hidden"
                    >
                      <div className="flex gap-3">
                        {/* 画像サムネイル */}
                        <div className="w-20 h-20 flex-shrink-0 bg-neutral-100">
                          {recipe.imageUrl ? (
                            <img
                              src={recipe.imageUrl}
                              alt={recipe.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-neutral-200"></div>
                          )}
                        </div>
                        
                        {/* レシピ情報 */}
                        <div className="flex-1 py-3 pr-4 min-w-0">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold text-neutral-900 truncate">
                              {recipe.name}
                            </h3>
                            <span className="text-xs px-2 py-1 bg-neutral-100 text-neutral-700 rounded whitespace-nowrap ml-2">
                              {recipe.category}
                            </span>
                          </div>
                          <div className="flex gap-4 text-sm text-neutral-600">
                            <span>{recipe.cookingTime}分</span>
                            <span>{recipe.nutrition.calories}kcal</span>
                            <span>P {recipe.nutrition.protein}g</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* 詳細栄養情報 */}
                <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-lg">
                  <h3 className="text-sm font-semibold text-neutral-900 mb-3">
                    合計栄養情報
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-neutral-600">カロリー</span>
                      <span className="font-medium">
                        {result.totalNutrition.calories}kcal
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">タンパク質</span>
                      <span className="font-medium">
                        {result.totalNutrition.protein}g
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">脂質</span>
                      <span className="font-medium">
                        {result.totalNutrition.fat}g
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">炭水化物</span>
                      <span className="font-medium">
                        {result.totalNutrition.carbohydrates}g
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">糖質</span>
                      <span className="font-medium">
                        {result.totalNutrition.sugar}g
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-600">食物繊維</span>
                      <span className="font-medium">
                        {result.totalNutrition.fiber}g
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
