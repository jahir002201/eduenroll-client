"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";

import type { Category } from "@/types/course";
import { getCategories } from "@/services/course.service";
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/services/admin.service";
import { getApiError } from "@/services/auth.service";
import type { FormEvent } from "react";

const emptyForm = { name: "", slug: "" };

export default function CategoryManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function handleNameChange(name: string) {
    setForm((current) => ({
      ...current,
      name,
      slug: editingId
        ? current.slug
        : name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
    }));
  }

  function handleEdit(category: Category) {
    setEditingId(category.id);
    setForm({ name: category.name, slug: category.slug });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = form.name.trim();
    const slug = form.slug.trim().toLowerCase();

    if (!name || !slug) {
      setError("Category name and slug are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      if (editingId) {
        await updateCategory(editingId, { name, slug });
        setMessage("Category updated successfully.");
      } else {
        await createCategory({ name, slug });
        setMessage("Category created successfully.");
      }

      resetForm();
      await loadCategories();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category: Category) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(category.id);
      setError("");
      setMessage("");

      await deleteCategory(category.id);

      setMessage("Category deleted successfully.");
      if (editingId === category.id) resetForm();
      await loadCategories();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setDeletingId("");
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Category Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Create, update and manage course categories.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadCategories()}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border bg-white p-5 shadow-sm"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-bold text-gray-900">
            {editingId ? "Edit Category" : "Create New Category"}
          </h3>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900"
            >
              <X size={16} /> Cancel
            </button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="category-name"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Category Name
            </label>
            <input
              id="category-name"
              value={form.name}
              onChange={(event) => handleNameChange(event.target.value)}
              placeholder="e.g. Web Development"
              required
              className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="category-slug"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Slug
            </label>
            <input
              id="category-slug"
              value={form.slug}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  slug: event.target.value
                    .toLowerCase()
                    .trim()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, ""),
                }))
              }
              placeholder="e.g. web-development"
              required
              className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-5 flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {editingId ? <Pencil size={16} /> : <Plus size={16} />}
          {saving
            ? "Saving..."
            : editingId
              ? "Update Category"
              : "Create Category"}
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="border-b px-5 py-4">
          <h3 className="font-bold text-gray-900">
            All Categories ({categories.length})
          </h3>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-14 animate-pulse rounded-lg bg-gray-100"
              />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No categories found. Create your first category above.
          </div>
        ) : (
          <div className="divide-y">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900">
                    {category.name}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    /{category.slug}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(category)}
                    className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <Pencil size={15} /> Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDelete(category)}
                    disabled={deletingId === category.id}
                    className="flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                    {deletingId === category.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
