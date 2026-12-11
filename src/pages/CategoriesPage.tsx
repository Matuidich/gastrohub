import { useState } from "react";
import AdminNav from "../components/AdminNav";
import CategoryForm from "../components/CategoryForm";
import StateNotice from "../components/StateNotice";
import { useAuth } from "../context/useAuth";
import { useResource } from "../context/useResource";
import { errorMessage } from "../services/api";
import { createCategory, deleteCategory, getCategories, updateCategory } from "../services/recipeService";
import type { Category, CategoryInput } from "../types/recipe";

export default function CategoriesPage() {
  const { token } = useAuth();
  const categories = useResource(token, getCategories);
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [deleting, setDeleting] = useState(false);

  function openForm(category: Category | "new") {
    setEditing(category);
    setNotice("");
    setActionError("");
  }

  async function save(input: CategoryInput) {
    const category = editing && editing !== "new" ? editing : undefined;
    const saved = category ? await updateCategory(token, category.id, input) : await createCategory(token, input);
    categories.setData((previous = []) => [
      ...previous.filter(({ id }) => id !== saved.id), saved,
    ].sort((a, b) => a.name.localeCompare(b.name, "es")));
    setEditing(null);
    setNotice(category ? "Categoría actualizada." : "Categoría creada.");
  }

  async function remove(category: Category) {
    if (!window.confirm("¿Eliminar «" + category.name + "»?")) return;
    setDeleting(true);
    setActionError("");
    setNotice("");
    try {
      await deleteCategory(token, category.id);
      categories.setData((previous) => previous?.filter(({ id }) => id !== category.id));
      setNotice("Categoría eliminada.");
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
        <div><h1>Categorías</h1><p>Organiza los platos que aparecen en la carta.</p></div>
        {categories.data && <button className="button primary" disabled={!!editing || deleting} onClick={() => openForm("new")}>Nueva categoría</button>}
      </div>
      <StateNotice loading={categories.loading} error={categories.error} onRetry={categories.retry} loadingText="Cargando categorías…" />
      {notice && <p className="notice notice-success" role="status">{notice}</p>}
      {actionError && <p className="notice notice-error" role="alert">{actionError}</p>}
      {editing && <CategoryForm key={editing === "new" ? "new" : editing.id}
        category={editing === "new" ? undefined : editing} onSave={save} onCancel={() => setEditing(null)} />}
      {categories.data && (categories.data.length ? (
        <div className="category-list">
          {categories.data.map((category) => (
            <article className="panel category-row" key={category.id}>
              <div><h2>{category.name}</h2>{category.description && <p>{category.description}</p>}</div>
              <div className="table-actions">
                <button className="button secondary small" aria-label={"Editar " + category.name} disabled={!!editing || deleting} onClick={() => openForm(category)}>Editar</button>
                <button className="button danger small" aria-label={"Eliminar " + category.name} disabled={!!editing || deleting} onClick={() => void remove(category)}>Eliminar</button>
              </div>
            </article>
          ))}
        </div>
      ) : <p className="notice">Todavía no hay categorías registradas.</p>)}
    </main>
  );
}
