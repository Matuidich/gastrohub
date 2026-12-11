import { useState } from "react";
import { useAuth } from "../context/useAuth";
import { useResource } from "../context/useResource";
import { getCatalog } from "../services/recipeService";
import RecipeCard from "../components/RecipeCard";
import StateNotice from "../components/StateNotice";

export default function MenuPage() {
  const { token } = useAuth();
  const catalog = useResource(token, getCatalog);
  const [categoryId, setCategoryId] = useState("");
  const [query, setQuery] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const [recipes, categories] = catalog.data ?? [[], []];
  const search = query.trim().toLocaleLowerCase("es-BO");
  const visible = recipes.filter((recipe) =>
    (!categoryId || recipe.categoryId === Number(categoryId)) &&
    (!onlyAvailable || recipe.available) &&
    (recipe.name + " " + recipe.ingredients.join(" ")).toLocaleLowerCase("es-BO").includes(search)
  );

  return (
    <main id="contenido" className="shell page" tabIndex={-1}>
      <header className="page-heading">
        <p className="eyebrow">Nuestra carta</p>
        <h1>Menú del restaurante</h1>
        <p>Consulta los ingredientes, precios en bolivianos y disponibilidad.</p>
      </header>
      <StateNotice loading={catalog.loading} error={catalog.error} onRetry={catalog.retry} loadingText="Cargando menú…" />
      {catalog.data && !catalog.loading && !catalog.error && (
        <>
          <search className="panel filter-bar" aria-label="Filtros del menú">
            <label htmlFor="menu-search">Buscar plato o ingrediente
              <input id="menu-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <label htmlFor="menu-category">Categoría
              <select id="menu-category" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
                <option value="">Todas las categorías</option>
                {categories.map(({ id, name }) => <option value={id} key={id}>{name}</option>)}
              </select>
            </label>
            <label className="check-label"><input type="checkbox" checked={onlyAvailable} onChange={(event) => setOnlyAvailable(event.target.checked)} /> Solo disponibles</label>
          </search>
          <p role="status" className="result-count">{visible.length === 1 ? "1 plato" : visible.length + " platos"}</p>
          {visible.length ? (
            <div className="dish-grid">{visible.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)}</div>
          ) : <p className="notice">No hay platos que coincidan con los filtros.</p>}
        </>
      )}
    </main>
  );
}
