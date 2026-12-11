import type { Recipe } from "../types/recipe";
import { difficultyLabels, formatPrice } from "../services/format";
import DishImage from "./DishImage";

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  return (
    <article className="dish-card">
      <DishImage src={recipe.image} alt={recipe.name} />
      <div className="dish-body">
        <div className="dish-meta">
          <p className="eyebrow">{recipe.categoryName}</p>
          <span className={recipe.available ? "tag" : "tag muted"}>{recipe.available ? "Disponible" : "Agotado"}</span>
        </div>
        <div className="dish-title">
          <h2>{recipe.name}</h2>
          <strong>{formatPrice(recipe.price)}</strong>
        </div>
        <p>{recipe.description}</p>
        <p className="card-note"><strong>Ingredientes</strong> {recipe.ingredients.join(", ")}</p>
        <p className="card-note">{recipe.cuisine} · {difficultyLabels[recipe.difficulty]} · {recipe.rating.toLocaleString("es-BO")}/5</p>
      </div>
    </article>
  );
}
