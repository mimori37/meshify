'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import recipesData from '@/lib/data/recipes.json';
import type { Recipe } from '@/lib/types/recipe';

const recipes = recipesData as Recipe[];

// 画像を持つレシピのみを抽出
const recipesWithImages = recipes.filter((recipe) => recipe.imageUrl);

export default function Home() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  const handleMealPlannerClick = () => {
    // 献立提案の結果をクリア
    if (typeof window !== 'undefined') {
      localStorage.removeItem('mealPlannerResult');
    }
  };

  // 背景画像のスライドショー
  useEffect(() => {
    if (recipesWithImages.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % recipesWithImages.length);
    }, 5000); // 5秒ごとに切り替え

    return () => clearInterval(interval);
  }, []);

  return (
    <main className="min-h-screen">
      {/* ヒーローセクション */}
      <div className="relative overflow-hidden">
        {/* 背景スライドショー */}
        {recipesWithImages.length > 0 && (
          <>
            <div className="absolute inset-0">
              {recipesWithImages.map((recipe, index) => (
                <div
                  key={recipe.id}
                  className={`absolute inset-0 transition-opacity duration-1000 ${
                    index === currentImageIndex ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <img
                    src={recipe.imageUrl}
                    alt={recipe.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-white/75 backdrop-blur-sm"></div>
                </div>
              ))}
            </div>
            
            {/* スライドショーインジケーター */}
            <div className="absolute bottom-8 left-0 right-0 z-10">
              <div className="flex justify-center gap-2">
                {recipesWithImages.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentImageIndex
                        ? 'bg-neutral-900 w-8'
                        : 'bg-neutral-400 hover:bg-neutral-600'
                    }`}
                    aria-label={`スライド ${index + 1} に移動`}
                  />
                ))}
              </div>
            </div>
          </>
        )}
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <div className="max-w-4xl animate-fade-in">
            <h1 className="text-6xl sm:text-8xl font-bold mb-8 text-neutral-900 tracking-tight leading-tight font-outfit">
              Meshify
            </h1>
            <p className="text-xl sm:text-2xl text-neutral-600 mb-12 leading-relaxed">
              栄養とタイムマネジメントをサポートする<br className="hidden sm:block" />
              次世代の献立管理システム
            </p>

            <div className="flex flex-col sm:flex-row gap-4 animate-slide-up">
              <Link
                href="/recipes"
                className="inline-flex items-center justify-center px-8 py-4 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors font-medium text-lg"
              >
                レシピを見る
              </Link>
              <Link
                href="/meal-planner"
                onClick={handleMealPlannerClick}
                className="inline-flex items-center justify-center px-8 py-4 bg-white border-2 border-neutral-900 text-neutral-900 rounded-lg hover:bg-neutral-50 transition-colors font-medium text-lg"
              >
                献立を提案してもらう
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 特徴セクション */}
      <div className="bg-white border-t border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-neutral-900">
                栄養最適化
              </h3>
              <p className="text-neutral-600 leading-relaxed">
                カロリーと時間の制約下でタンパク質を最大化する献立を自動提案。3次元動的計画法で科学的にアプローチ。
              </p>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-neutral-900">
                時短レシピ
              </h3>
              <p className="text-neutral-600 leading-relaxed">
                忙しいあなたのために、調理時間を考慮したレシピ検索。効率的な献立作りをサポート。
              </p>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-neutral-900">
                モバイル対応
              </h3>
              <p className="text-neutral-600 leading-relaxed">
                スマホ・タブレットで料理中も快適に閲覧できるレスポンシブデザイン。
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 追加セクション */}
      <div className="bg-neutral-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            データサイエンスで献立作りを革新
          </h2>
          <p className="text-neutral-300 text-lg max-w-3xl mx-auto leading-relaxed">
            複雑なアルゴリズムとデータ分析により、あなたの健康目標と時間制約に最適な献立を瞬時に提案。毎日の食事計画がこれまでになく簡単に。
          </p>
        </div>
      </div>
    </main>
  );
}
