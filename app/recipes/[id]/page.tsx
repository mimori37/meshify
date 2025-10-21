import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Recipe } from '@/lib/types/recipe';
import { getNutritionPerServing } from '@/lib/types/recipe';
import recipesData from '@/lib/data/recipes.json';

const recipes = recipesData as Recipe[];

export async function generateStaticParams() {
  return recipes.map((recipe) => ({
    id: recipe.id,
  }));
}

export default async function RecipeDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const { id } = await params;
  const { from } = await searchParams;
  const recipe = recipes.find((r) => r.id === id);

  if (!recipe) {
    notFound();
  }

  const perServing = getNutritionPerServing(recipe.nutrition, recipe.servings);
  const fromMealPlanner = from === 'meal-planner';

  return (
    <main className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-3 mb-8">
          {fromMealPlanner ? (
            <>
              <Link
                href="/meal-planner"
                className="inline-flex items-center px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors text-sm font-medium"
              >
                ← 献立提案に戻る
              </Link>
              <Link
                href="/recipes"
                className="inline-flex items-center px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors text-sm font-medium"
              >
                レシピ一覧
              </Link>
            </>
          ) : (
            <Link
              href="/recipes"
              className="inline-flex items-center px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors text-sm font-medium"
            >
              ← レシピ一覧に戻る
            </Link>
          )}
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
          {/* ヘッダー */}
          {recipe.imageUrl ? (
            <div className="h-80 relative overflow-hidden bg-neutral-100">
              <img
                src={recipe.imageUrl}
                alt={recipe.name}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="h-80 bg-neutral-100"></div>
          )}

          <div className="p-8 sm:p-10">
            {/* タイトルとタグ */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-neutral-900 mb-4 tracking-tight">
                {recipe.name}
              </h1>
              <p className="text-neutral-600 text-lg mb-4 leading-relaxed">{recipe.description}</p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-neutral-100 text-neutral-700 text-sm font-medium rounded">
                  {recipe.category}
                </span>
                {recipe.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 border border-neutral-200 text-neutral-600 text-sm rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* 基本情報 */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
              <div className="text-center p-5 bg-neutral-50 border border-neutral-200 rounded-lg">
                <div className="text-xs text-neutral-600 mb-1">人数</div>
                <div className="text-xl font-bold text-neutral-900">{recipe.servings}人分</div>
              </div>
              <div className="text-center p-5 bg-neutral-50 border border-neutral-200 rounded-lg">
                <div className="text-xs text-neutral-600 mb-1">調理時間</div>
                <div className="text-xl font-bold text-neutral-900">{recipe.cookingTime}分</div>
              </div>
              <div className="text-center p-5 bg-neutral-50 border border-neutral-200 rounded-lg">
                <div className="text-xs text-neutral-600 mb-1">カロリー</div>
                <div className="text-xl font-bold text-neutral-900">{recipe.nutrition.calories}kcal</div>
              </div>
              <div className="text-center p-5 bg-neutral-50 border border-neutral-200 rounded-lg">
                <div className="text-xs text-neutral-600 mb-1">タンパク質</div>
                <div className="text-xl font-bold text-neutral-900">{recipe.nutrition.protein}g</div>
              </div>
            </div>

            {/* 栄養情報 */}
            <div className="mb-10">
              <h2 className="text-2xl font-semibold text-neutral-900 mb-5">
                栄養情報
              </h2>
              <div className="bg-neutral-50 border border-neutral-200 p-6 rounded-lg">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <div className="text-sm font-medium text-neutral-700 mb-3">
                      全体（{recipe.servings}人分）
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-neutral-600">カロリー</span>
                        <span className="font-medium">{recipe.nutrition.calories}kcal</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">タンパク質</span>
                        <span className="font-medium">{recipe.nutrition.protein}g</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">脂質</span>
                        <span className="font-medium">{recipe.nutrition.fat}g</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">炭水化物</span>
                        <span className="font-medium">{recipe.nutrition.carbohydrates}g</span>
                      </div>
                      <div className="flex justify-between text-neutral-500">
                        <span className="pl-4">糖質</span>
                        <span>{recipe.nutrition.sugar}g</span>
                      </div>
                      <div className="flex justify-between text-neutral-500">
                        <span className="pl-4">食物繊維</span>
                        <span>{recipe.nutrition.fiber}g</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-neutral-700 mb-3">
                      1人分あたり
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-neutral-600">カロリー</span>
                        <span className="font-medium">{perServing.calories}kcal</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">タンパク質</span>
                        <span className="font-medium">{perServing.protein}g</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">脂質</span>
                        <span className="font-medium">{perServing.fat}g</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">炭水化物</span>
                        <span className="font-medium">{perServing.carbohydrates}g</span>
                      </div>
                      <div className="flex justify-between text-neutral-500">
                        <span className="pl-4">糖質</span>
                        <span>{perServing.sugar}g</span>
                      </div>
                      <div className="flex justify-between text-neutral-500">
                        <span className="pl-4">食物繊維</span>
                        <span>{perServing.fiber}g</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 材料 */}
            <div className="mb-10">
              <h2 className="text-2xl font-semibold text-neutral-900 mb-5">材料</h2>
              <div className="bg-white border border-neutral-200 p-6 rounded-lg">
                <ul className="space-y-3">
                  {recipe.ingredients.map((ingredient, index) => (
                    <li
                      key={index}
                      className="flex justify-between items-start py-2 border-b border-neutral-100 last:border-0"
                    >
                      <span className="text-neutral-900 font-medium">{ingredient.name}</span>
                      <span className="text-neutral-700 text-right font-medium">
                        {ingredient.amount}
                        {ingredient.notes && (
                          <span className="block text-xs text-neutral-500 mt-1 font-normal">
                            {ingredient.notes}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 調理手順 */}
            <div>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-5">
                作り方
              </h2>
              <ol className="space-y-4">
                {recipe.steps.map((step) => (
                  <li key={step.order} className="flex gap-4 p-5 bg-neutral-50 border border-neutral-200 rounded-lg">
                    <div className="flex-shrink-0 w-10 h-10 bg-neutral-900 text-white rounded-lg flex items-center justify-center font-bold">
                      {step.order}
                    </div>
                    <p className="flex-1 text-neutral-700 pt-2 leading-relaxed">
                      {step.description}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
