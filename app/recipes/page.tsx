'use client';

import { useState } from 'react';
import Link from 'next/link';
import { sortRecipes } from '@/lib/core/sort';
import type { Recipe, OrderBy, Order } from '@/lib/types/recipe';
import recipesData from '@/lib/data/recipes.json';

const recipes = recipesData as Recipe[];

type SortOption = {
  key: OrderBy;
  label: string;
};

const sortOptions: SortOption[] = [
  { key: 'name', label: '料理名' },
  { key: 'calories', label: 'カロリー' },
  { key: 'cookingTime', label: '調理時間' },
];

export default function RecipesPage() {
  const [orderBy, setOrderBy] = useState<OrderBy>('name');
  const [order, setOrder] = useState<Order>('asc');

  const sortedRecipes = sortRecipes(recipes, orderBy, order);

  const handleSortClick = (key: OrderBy) => {
    if (orderBy === key) {
      // 同じ項目をクリックしたら昇順/降順を切り替え
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      // 別の項目をクリックしたら昇順で設定
      setOrderBy(key);
      setOrder('asc');
    }
  };

  return (
    <main className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 text-neutral-900 tracking-tight">
            レシピ一覧
          </h1>
          <p className="text-neutral-600 text-lg">
            美味しくて栄養満点のレシピをお楽しみください
          </p>
        </div>

        {/* ソート機能 */}
        <div className="bg-white border border-neutral-200 p-4 rounded-lg mb-8">
          <div className="flex flex-wrap gap-2">
            {sortOptions.map((option) => {
              const isActive = orderBy === option.key;
              return (
                <button
                  key={option.key}
                  onClick={() => handleSortClick(option.key)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`}
                >
                  {option.label}
                  {isActive && (
                    <svg
                      className={`w-4 h-4 transition-transform ${
                        order === 'desc' ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 15l7-7 7 7"
                      />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* レシピカード一覧 */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedRecipes.map((recipe) => (
            <Link
              key={recipe.id}
              href={`/recipes/${recipe.id}`}
              className="bg-white border border-neutral-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow group"
            >
              {recipe.imageUrl ? (
                <div className="h-48 relative overflow-hidden bg-neutral-100">
                  <img
                    src={recipe.imageUrl}
                    alt={recipe.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              ) : (
                <div className="h-48 bg-neutral-100"></div>
              )}
              <div className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-neutral-900 group-hover:text-neutral-700 transition-colors">
                  {recipe.name}
                </h3>
                  <span className="text-xs px-2 py-1 bg-neutral-100 text-neutral-700 rounded font-medium whitespace-nowrap ml-2">
                    {recipe.category}
                  </span>
                </div>
                <p className="text-sm text-neutral-600 mb-4 line-clamp-2">
                  {recipe.description}
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {recipe.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-1 border border-neutral-200 text-neutral-600 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex justify-between text-sm text-neutral-600 border-t border-neutral-100 pt-3">
                  <span>{recipe.cookingTime}分</span>
                  <span>{recipe.nutrition.calories}kcal</span>
                  <span>P {recipe.nutrition.protein}g</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
