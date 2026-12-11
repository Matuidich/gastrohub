import { useState } from "react";
import type { FormEvent } from "react";
import { errorMessage } from "../services/api";
import type { Category, CategoryInput } from "../types/recipe";

interface Props {
  category?: Category;
  onSave: (input: CategoryInput) => Promise<void>;
  onCancel: () => void;
}

export default function CategoryForm({ category, onSave, onCancel }: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    if (name.length < 2) {
      setError("El nombre debe tener al menos dos caracteres.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave({ name, description: String(form.get("description")).trim() });
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="panel form-stack edit-form" onSubmit={submit}>
      <h2>{category ? "Editar categoría" : "Nueva categoría"}</h2>
      <fieldset className="form-stack" disabled={saving}>
        <label>Nombre<input name="name" defaultValue={category?.name} minLength={2} maxLength={80} required autoFocus /></label>
        <label>Descripción<textarea name="description" defaultValue={category?.description} maxLength={240} /></label>
      </fieldset>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="button" className="button secondary" onClick={onCancel} disabled={saving}>Cancelar</button>
        <button type="submit" className="button primary" disabled={saving}>{saving ? "Guardando…" : "Guardar categoría"}</button>
      </div>
    </form>
  );
}
