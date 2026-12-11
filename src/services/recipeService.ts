import { api } from "./api";
import type { Category, CategoryInput, Recipe, RecipeInput } from "../types/recipe";

export function getRecipes(token: string, signal?: AbortSignal) {
  return api<Recipe[]>("/dishes", token, { signal });
}

export function createRecipe(token: string, recipe: RecipeInput) {
  return api<Recipe>("/dishes", token, { method: "POST", body: JSON.stringify(recipe) });
}

export function updateRecipe(token: string, id: number, recipe: RecipeInput) {
  return api<Recipe>("/dishes/" + id, token, { method: "PUT", body: JSON.stringify(recipe) });
}

export function deleteRecipe(token: string, id: number) {
  return api<void>("/dishes/" + id, token, { method: "DELETE" });
}

export function getCategories(token: string, signal?: AbortSignal) {
  return api<Category[]>("/categories", token, { signal });
}

export function createCategory(token: string, category: CategoryInput) {
  return api<Category>("/categories", token, { method: "POST", body: JSON.stringify(category) });
}

export function updateCategory(token: string, id: number, category: CategoryInput) {
  return api<Category>("/categories/" + id, token, { method: "PUT", body: JSON.stringify(category) });
}

export function deleteCategory(token: string, id: number) {
  return api<void>("/categories/" + id, token, { method: "DELETE" });
}

export function getCatalog(token: string, signal: AbortSignal) {
  return Promise.all([getRecipes(token, signal), getCategories(token, signal)]);
}
