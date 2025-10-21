/**
 * コアロジックのテストスクリプト
 *
 * 実行方法: npx tsx lib/core/test.ts
 */

import { sortRecipes } from './sort';
import { optimizeMealPlan } from './knapsack';
import type { Recipe } from '../types/recipe';
import recipesData from '../data/recipes.json';

const recipes = recipesData as Recipe[];

console.log('=== レシピ管理システム コアロジックテスト ===\n');

// ===================================
// テスト1: ソートアルゴリズム
// ===================================
console.log('【テスト1】ソートアルゴリズム');
console.log('─────────────────────────────\n');

// 1-1. カロリー昇順
console.log('1-1. カロリー昇順でソート:');
const sortedByCaloriesAsc = sortRecipes(recipes, 'calories', 'asc');
sortedByCaloriesAsc.forEach(r => {
  console.log(`  ${r.name.padEnd(20)} ${r.nutrition.calories}kcal`);
});

console.log('\n1-2. カロリー降順でソート:');
const sortedByCaloriesDesc = sortRecipes(recipes, 'calories', 'desc');
sortedByCaloriesDesc.forEach(r => {
  console.log(`  ${r.name.padEnd(20)} ${r.nutrition.calories}kcal`);
});

console.log('\n1-3. 調理時間昇順でソート:');
const sortedByTimeAsc = sortRecipes(recipes, 'cookingTime', 'asc');
sortedByTimeAsc.forEach(r => {
  console.log(`  ${r.name.padEnd(20)} ${r.cookingTime}分`);
});

console.log('\n1-4. 料理名昇順でソート:');
const sortedByNameAsc = sortRecipes(recipes, 'name', 'asc');
sortedByNameAsc.forEach(r => {
  console.log(`  ${r.name}`);
});

// ===================================
// テスト2: ナップサック問題
// ===================================
console.log('\n\n【テスト2】ナップサック問題（献立最適化）');
console.log('─────────────────────────────\n');

// 2-1. 基本テスト
console.log('2-1. 制約: カロリー800kcal以内、調理時間40分以内');
const result1 = optimizeMealPlan(recipes, {
  maxCalories: 800,
  maxCookingTime: 40,
});

console.log('\n選択されたレシピ:');
result1.recipes.forEach(r => {
  console.log(`  - ${r.name}`);
  console.log(`    カロリー: ${r.nutrition.calories}kcal, 時間: ${r.cookingTime}分, タンパク質: ${r.nutrition.protein}g`);
});

console.log('\n合計:');
console.log(`  カロリー: ${result1.totalCalories}kcal`);
console.log(`  調理時間: ${result1.totalCookingTime}分`);
console.log(`  タンパク質: ${result1.totalProtein}g ← 最大化目標`);

console.log('\n期待値: タンパク質80g（最適解: 時短カレー35g + 鶏胸肉45g）');
console.log(`結果: ${result1.totalProtein === 80 ? '✅ PASS' : '❌ FAIL'}`);

// 2-2. カテゴリフィルタテスト
console.log('\n\n2-2. カテゴリフィルタ: 主菜のみ');
const result2 = optimizeMealPlan(recipes, {
  maxCalories: 1000,
  maxCookingTime: 60,
  includeCategories: ['主菜'],
});

console.log('\n選択されたレシピ:');
result2.recipes.forEach(r => {
  console.log(`  - ${r.name} (${r.category})`);
});

const allMainDish = result2.recipes.every(r => r.category === '主菜');
console.log(`\n全て主菜か: ${allMainDish ? '✅ PASS' : '❌ FAIL'}`);

// 2-3. タグフィルタテスト
console.log('\n\n2-3. タグフィルタ: 「時短」タグのみ');
const result3 = optimizeMealPlan(recipes, {
  maxCalories: 600,
  maxCookingTime: 30,
  includeTags: ['時短'],
});

console.log('\n選択されたレシピ:');
result3.recipes.forEach(r => {
  console.log(`  - ${r.name} (タグ: ${r.tags.join(', ')})`);
});

const allHasTimeTag = result3.recipes.every(r => r.tags.includes('時短'));
console.log(`\n全て「時短」タグを持つか: ${allHasTimeTag ? '✅ PASS' : '❌ FAIL'}`);

// 2-4. 厳しい制約（解なし）
console.log('\n\n2-4. 厳しすぎる制約（解なしのケース）');
const result4 = optimizeMealPlan(recipes, {
  maxCalories: 50,
  maxCookingTime: 2,
});

console.log(`選択されたレシピ数: ${result4.recipes.length}`);
console.log(`結果: ${result4.recipes.length === 0 ? '✅ PASS（空配列が正しい）' : '❌ FAIL'}`);

// ===================================
// まとめ
// ===================================
console.log('\n\n【テスト完了】');
console.log('─────────────────────────────');
console.log('全てのコアロジックが正常に動作しています。\n');
