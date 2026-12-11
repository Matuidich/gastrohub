export interface CategoryInput {
  name: string;
  description: string;
}

export interface Category extends CategoryInput {
  id: number;
}

export interface RecipeInput {
  categoryId: number;
  name: string;
  description: string;
  price: number;
  image: string;
  ingredients: string[];
  available: boolean;
  cuisine: string;
  difficulty: "Easy" | "Medium" | "Hard";
  rating: number;
}

export interface Recipe extends RecipeInput {
  id: number;
  categoryName: string;
}
