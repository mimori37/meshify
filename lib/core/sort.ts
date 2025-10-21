import type { Recipe, OrderBy, Order } from '../types/recipe';

/**
 * レシピの配列を指定された条件でソートする
 * ※標準ライブラリのソート関数は使用禁止のため、マージソートを実装
 *
 * @param recipes - ソート対象のレシピ配列
 * @param orderBy - ソートの基準（"id", "name", "calories", "cookingTime"）
 * @param order - 並び順（"asc" または "desc"）
 * @returns ソートされたレシピの配列
 */
export function sortRecipes(
  recipes: Recipe[],
  orderBy: OrderBy,
  order: Order
): Recipe[] {
  // 空配列の場合はそのまま返す
  if (recipes.length === 0) {
    return recipes;
  }

  // マージソート実行
  const sorted = mergeSort(recipes, orderBy);

  // 降順の場合は反転
  return order === 'desc' ? sorted.reverse() : sorted;
}

/**
 * マージソート（安定ソート、O(n log n)）
 *
 * @param arr - ソート対象の配列
 * @param orderBy - ソート基準
 * @returns ソートされた配列
 */
function mergeSort(arr: Recipe[], orderBy: OrderBy): Recipe[] {
  // ベースケース: 要素が1つ以下ならそのまま返す
  if (arr.length <= 1) {
    return arr;
  }

  // 配列を半分に分割
  const mid = Math.floor(arr.length / 2);
  const left = arr.slice(0, mid);
  const right = arr.slice(mid);

  // 再帰的にソートしてマージ
  return merge(mergeSort(left, orderBy), mergeSort(right, orderBy), orderBy);
}

/**
 * 2つのソート済み配列をマージする
 *
 * @param left - 左側の配列
 * @param right - 右側の配列
 * @param orderBy - ソート基準
 * @returns マージされた配列
 */
function merge(left: Recipe[], right: Recipe[], orderBy: OrderBy): Recipe[] {
  const result: Recipe[] = [];
  let leftIndex = 0;
  let rightIndex = 0;

  // 両方の配列に要素が残っている間、小さい方を結果に追加
  while (leftIndex < left.length && rightIndex < right.length) {
    if (compare(left[leftIndex], right[rightIndex], orderBy) <= 0) {
      result.push(left[leftIndex]);
      leftIndex++;
    } else {
      result.push(right[rightIndex]);
      rightIndex++;
    }
  }

  // 残った要素を追加
  while (leftIndex < left.length) {
    result.push(left[leftIndex]);
    leftIndex++;
  }

  while (rightIndex < right.length) {
    result.push(right[rightIndex]);
    rightIndex++;
  }

  return result;
}

/**
 * 2つのレシピを比較する
 *
 * @param a - 比較対象のレシピA
 * @param b - 比較対象のレシピB
 * @param orderBy - ソート基準
 * @returns
 *   - a < b なら負の数
 *   - a == b なら 0
 *   - a > b なら正の数
 */
function compare(a: Recipe, b: Recipe, orderBy: OrderBy): number {
  let valueA: number | string;
  let valueB: number | string;

  switch (orderBy) {
    case 'id':
      valueA = a.id;
      valueB = b.id;
      break;
    case 'name':
      valueA = a.name;
      valueB = b.name;
      break;
    case 'calories':
      valueA = a.nutrition.calories;
      valueB = b.nutrition.calories;
      break;
    case 'cookingTime':
      valueA = a.cookingTime;
      valueB = b.cookingTime;
      break;
    default:
      // TypeScriptの型チェックにより、ここには到達しないはず
      throw new Error(`Invalid orderBy: ${orderBy}`);
  }

  // 数値の比較
  if (typeof valueA === 'number' && typeof valueB === 'number') {
    return valueA - valueB;
  }

  // 文字列の比較
  if (typeof valueA === 'string' && typeof valueB === 'string') {
    return valueA.localeCompare(valueB, 'ja');
  }

  // 型が異なる場合（本来は発生しない）
  return 0;
}
