import { useState } from "react";
import type { FormEvent } from "react";
import type { Category, Recipe, RecipeInput } from "../types/recipe";
import { errorMessage } from "../services/api";

interface Props {
  recipe?: Recipe;
  categories: Category[];
  onSave: (recipe: RecipeInput) => Promise<void>;
  onCancel: () => void;
}

export default function RecipeForm({ recipe, categories, onSave, onCancel }: Props) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const ingredients = String(data.get("ingredients")).split(/[,\n]/).map((value) => value.trim()).filter(Boolean);
    const input: RecipeInput = {
      name: String(data.get("name")).trim(),
      categoryId: Number(data.get("category")),
      description: String(data.get("description")).trim(),
      price: Number(data.get("price")),
      image: String(data.get("image")).trim(),
      ingredients,
      available: data.has("available"),
      cuisine: String(data.get("cuisine")).trim(),
      difficulty: data.get("difficulty") as RecipeInput["difficulty"],
      rating: recipe?.rating ?? 0,
    };

    if (input.name.length < 3 || !input.description || !input.cuisine || !input.categoryId ||
        !ingredients.length || ingredients.length > 30 || ingredients.some((value) => value.length > 80)) {
      setError("Completa los campos e ingresa de 1 a 30 ingredientes de hasta 80 caracteres.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      await onSave(input);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="panel form-stack edit-form" onSubmit={handleSubmit}>
      <h2>{recipe ? "Editar plato" : "Nuevo plato"}</h2>
      <fieldset className="form-grid" disabled={saving}>
        <label>Nombre del plato
          <input name="name" defaultValue={recipe?.name} required minLength={3} maxLength={120} autoFocus />
        </label>
        <label>Categoría
          <select name="category" defaultValue={recipe?.categoryId ?? ""} required>
            <option value="">Selecciona una categoría</option>
            {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>Precio (Bs)
          <input name="price" type="number" min="0.01" max="999999.99" step="0.01" defaultValue={recipe?.price} required />
        </label>
        <label>Tipo de cocina
          <input name="cuisine" defaultValue={recipe?.cuisine} required maxLength={60} />
        </label>
        <label>Dificultad
          <select name="difficulty" defaultValue={recipe?.difficulty ?? "Easy"}>
            <option value="Easy">Fácil</option><option value="Medium">Media</option><option value="Hard">Difícil</option>
          </select>
        </label>
        <label className="check-label"><input name="available" type="checkbox" defaultChecked={recipe?.available ?? true} /> Disponible en el menú</label>
        <label className="full-width">Descripción
          <textarea name="description" defaultValue={recipe?.description} maxLength={300} required />
        </label>
        <label className="full-width">Imagen
          <input name="image" aria-describedby="image-help" defaultValue={recipe?.image} maxLength={2048} required />
          <span id="image-help" className="field-help">URL HTTPS o ruta local de /images/.</span>
        </label>
        <label className="full-width">Ingredientes
          <textarea name="ingredients" defaultValue={recipe?.ingredients.join("\n")} maxLength={2460} required aria-describedby="ingredients-help" />
          <span id="ingredients-help" className="field-help">Separa los ingredientes con comas o saltos de línea.</span>
        </label>
      </fieldset>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="button" className="button secondary" onClick={onCancel} disabled={saving}>Cancelar</button>
        <button type="submit" className="button primary" disabled={saving}>{saving ? "Guardando…" : "Guardar plato"}</button>
      </div>
    </form>
  );
}
