import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { clearCategoryImages } from "../api/categoryImages";

const MAX_IMAGE_BYTES = 200 * 1024;

// Admin panel: lists the skill categories, adds new ones and edits existing ones.
function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  // null: nothing changed, "": remove the picture, otherwise the new picture
  const [image, setImage] = useState(null);
  const [editing, setEditing] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest("/categories")
      .then(setCategories)
      .catch((err) => setError(err.message));
  }, []);

  // Fills the form with a category to edit, or empties it when given null
  function startEditing(category) {
    setEditing(category);
    setName(category?.name ?? "");
    setImage(null);
    setError("");
    setFileKey((key) => key + 1);
  }

  function handleImage(e) {
    const input = e.target;
    const file = input.files[0];
    setError("");
    setImage(null);
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type) || file.size > MAX_IMAGE_BYTES) {
      setError("Choose a PNG or JPG image smaller than 200 KB");
      input.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setError("");
    setSaving(true);
    try {
      const saved = await apiRequest(
        editing ? `/admin/categories/${editing.id}` : "/admin/categories",
        { method: editing ? "PUT" : "POST", body: { name: name.trim(), image } }
      );
      setCategories((prev) =>
        editing ? prev.map((c) => (c.id === saved.id ? saved : c)) : [...prev, saved]
      );
      clearCategoryImages();
      startEditing(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel">
      <h2>Skill categories</h2>
      <p className="muted">Select a category to edit it.</p>
      <ul className="category-list">
        {categories.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              className="badge"
              aria-pressed={editing?.id === c.id}
              onClick={() => startEditing(c)}
            >
              {c.image && <img src={c.image} alt="" />}
              {c.name}
            </button>
          </li>
        ))}
      </ul>
      {editing && <h3>Editing {editing.name}</h3>}
      <form className="category-form" onSubmit={handleSubmit}>
        <input
          type="text"
          aria-label="Category name"
          placeholder={editing ? "Category name" : "New category name"}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          required
        />
        <label className="category-file">
          Picture (optional, PNG or JPG up to 200 KB)
          <input
            key={fileKey}
            type="file"
            accept="image/png, image/jpeg"
            onChange={handleImage}
          />
        </label>
        {(image ?? editing?.image) && (
          <img className="category-preview" src={image ?? editing.image} alt="Category picture" />
        )}
        <button className="btn" type="submit" disabled={saving}>
          {saving ? "Saving..." : editing ? "Save changes" : "Add category"}
        </button>
        {editing && (image ?? editing.image) && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              setImage("");
              setFileKey((key) => key + 1);
            }}
          >
            Remove picture
          </button>
        )}
        {editing && (
          <button type="button" className="btn btn-secondary" onClick={() => startEditing(null)}>
            Cancel
          </button>
        )}
      </form>
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  );
}

export default CategoryManager;
