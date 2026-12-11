import { useState } from "react";
import { Link } from "react-router-dom";
import RecipeForm from "../components/RecipeForm";
import AdminNav from "../components/AdminNav";
import DishImage from "../components/DishImage";
import StateNotice from "../components/StateNotice";
import { useAuth } from "../context/useAuth";
import { useResource } from "../context/useResource";
import { errorMessage } from "../services/api";
import { formatPrice } from "../services/format";
import { createRecipe, deleteRecipe, getCatalog, updateRecipe } from "../services/recipeService";
import type { Recipe, RecipeInput } from "../types/recipe";

export default function AdminPage() {
  const { token } = useAuth();
  const catalog = useResource(token, getCatalog);
  const [editing, setEditing] = useState<Recipe | "new" | null>(null);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [recipes, categories] = catalog.data ?? [[], []];

  function openForm(recipe: Recipe | "new") {
    setEditing(recipe);
    setNotice("");
    setActionError("");
  }

  async function save(input: RecipeInput) {
    const recipe = editing && editing !== "new" ? editing : undefined;
    const saved = recipe ? await updateRecipe(token, recipe.id, input) : await createRecipe(token, input);
    catalog.setData((data) => data && [
      recipe ? data[0].map((entry) => entry.id === recipe.id ? saved : entry) : [...data[0], saved],
      data[1],
    ]);
    setEditing(null);
    setNotice(recipe ? "Plato actualizado." : "Plato creado.");
  }

  async function remove(recipe: Recipe) {
    if (!window.confirm("¿Eliminar «" + recipe.name + "»?")) return;
    setDeleting(true);
    setNotice("");
    setActionError("");
    try {
      await deleteRecipe(token, recipe.id);
      catalog.setData((data) => data && [data[0].filter(({ id }) => id !== recipe.id), data[1]]);
      setNotice("Plato eliminado.");
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main id="contenido" className="shell page" tabIndex={-1}>
      <AdminNav />
      <div className="section-heading page-heading">
        <div><h1>Gestión de platos</h1><p>Administra la carta y la disponibilidad de cada plato.</p></div>
        {catalog.data && <button className="button primary" disabled={!categories.length || !!editing || deleting} onClick={() => openForm("new")}>Nuevo plato</button>}
      </div>
      <StateNotice loading={catalog.loading} error={catalog.error} onRetry={catalog.retry} loadingText="Cargando platos…" />
      {notice && <p className="notice notice-success" role="status">{notice}</p>}
      {actionError && <p className="notice notice-error" role="alert">{actionError}</p>}
      {catalog.data && !categories.length && <p className="notice">Crea una <Link className="text-link" to="/admin/categorias">categoría</Link> para registrar platos.</p>}
      {editing && <RecipeForm key={editing === "new" ? "new" : editing.id} recipe={editing === "new" ? undefined : editing}
        categories={categories} onSave={save} onCancel={() => setEditing(null)} />}
      {catalog.data && (recipes.length ? (
        <div className="table-container" role="region" aria-label="Tabla de platos" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr><th scope="col">Plato</th><th scope="col">Categoría</th><th scope="col">Precio</th><th scope="col">Disponibilidad</th><th scope="col">Acciones</th></tr>
            </thead>
            <tbody>
              {recipes.map((recipe) => (
                <tr key={recipe.id}>
                  <th scope="row"><div className="table-dish"><DishImage src={recipe.image} alt="" thumbnail />{recipe.name}</div></th>
                  <td>{recipe.categoryName}</td>
                  <td className="price">{formatPrice(recipe.price)}</td>
                  <td><span className={recipe.available ? "tag" : "tag muted"}>{recipe.available ? "Disponible" : "Agotado"}</span></td>
                  <td>
                    <div className="table-actions">
                      <button className="button secondary small" aria-label={"Editar " + recipe.name} disabled={!!editing || deleting} onClick={() => openForm(recipe)}>Editar</button>
                      <button className="button danger small" aria-label={"Eliminar " + recipe.name} disabled={!!editing || deleting} onClick={() => void remove(recipe)}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="notice">Todavía no hay platos registrados.</p>)}
    </main>
  );
}
