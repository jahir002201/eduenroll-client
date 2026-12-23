"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Category, CourseLevel } from "@/types/course";
import type {
  CourseFormData,
  InstructorCourse,
} from "@/types/instructor";

interface Props {
  categories: Category[];
  editingCourse: InstructorCourse | null;
  saving: boolean;
  onSubmit: (data: CourseFormData) => Promise<void>;
  onCancel: () => void;
}

const initialForm: CourseFormData = {
  title: "",
  slug: "",
  description: "",
  thumbnail: "",
  price: 0,
  level: "BEGINNER",
  duration: 1,
  categoryId: "",
};

export default function CourseForm({
  categories,
  editingCourse,
  saving,
  onSubmit,
  onCancel,
}: Props) {
  const [form, setForm] = useState<CourseFormData>(initialForm);

  useEffect(() => {
    if (editingCourse) {
      setForm({
        title: editingCourse.title,
        slug: editingCourse.slug,
        description: editingCourse.description,
        thumbnail: editingCourse.thumbnail ?? "",
        price: Number(editingCourse.price),
        level: editingCourse.level,
        duration: editingCourse.duration ?? 1,
        categoryId: editingCourse.category?.id ?? "",
      });
    } else {
      setForm(initialForm);
    }
  }, [editingCourse]);

  function updateField(
    name: keyof CourseFormData,
    value: string | number,
  ) {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function generateSlug(title: string) {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    await onSubmit({
      ...form,
      title: form.title.trim(),
      slug: form.slug.trim().toLowerCase(),
      description: form.description.trim(),
      thumbnail: form.thumbnail.trim(),
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-xl font-bold text-gray-900">
          {editingCourse ? "Edit Course" : "Create New Course"}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Provide the course information below.
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold">Course Title</label>
        <input
          required
          minLength={5}
          maxLength={200}
          value={form.title}
          onChange={(e) => {
            const title = e.target.value;
            setForm((previous) => ({
              ...previous,
              title,
              ...(editingCourse ? {} : { slug: generateSlug(title) }),
            }));
          }}
          className="w-full rounded-lg border p-3 outline-none focus:border-blue-600"
          placeholder="Complete Web Development Bootcamp"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold">Course Slug</label>
        <input
          required
          value={form.slug}
          onChange={(e) => updateField("slug", e.target.value)}
          className="w-full rounded-lg border p-3 outline-none focus:border-blue-600"
          placeholder="complete-web-development-bootcamp"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold">Description</label>
        <textarea
          required
          minLength={20}
          rows={5}
          value={form.description}
          onChange={(e) => updateField("description", e.target.value)}
          className="w-full rounded-lg border p-3 outline-none focus:border-blue-600"
          placeholder="Describe what students will learn..."
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold">
          Thumbnail URL
        </label>
        <input
          type="url"
          value={form.thumbnail}
          onChange={(e) => updateField("thumbnail", e.target.value)}
          className="w-full rounded-lg border p-3 outline-none focus:border-blue-600"
          placeholder="https://example.com/course.jpg"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold">Price (BDT)</label>
          <input
            type="number"
            required
            min="0"
            step="0.01"
            value={form.price}
            onChange={(e) => updateField("price", Number(e.target.value))}
            className="w-full rounded-lg border p-3 outline-none focus:border-blue-600"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">Duration (Hours)</label>
          <input
            type="number"
            min="1"
            required
            step="1"
            value={form.duration}
            onChange={(e) => updateField("duration", Number(e.target.value))}
            className="w-full rounded-lg border p-3 outline-none focus:border-blue-600"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">Level</label>
          <select
            value={form.level}
            onChange={(e) => updateField("level", e.target.value as CourseLevel)}
            className="w-full rounded-lg border bg-white p-3 outline-none focus:border-blue-600"
          >
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">Category</label>
          <select
            required
            value={form.categoryId}
            onChange={(e) => updateField("categoryId", e.target.value)}
            className="w-full rounded-lg border bg-white p-3 outline-none focus:border-blue-600"
          >
            <option value="">Select Category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          disabled={saving}
          className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {saving ? "Saving..." : editingCourse ? "Update Course" : "Create Course"}
        </button>

        {editingCourse && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border px-6 py-3 font-semibold text-gray-700"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
