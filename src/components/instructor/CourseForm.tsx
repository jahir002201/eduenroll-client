"use client";

import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  BookOpen,
  Image as ImageIcon,
  IndianRupee,
  Clock3,
  Layers3,
  FileText,
  Link2,
  LoaderCircle,
  Save,
  X,
  Eye,
} from "lucide-react";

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

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

function generateSlug(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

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

  const previewImage = form.thumbnail.trim();

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-950 px-6 py-6 text-white sm:px-8">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-300">
            <BookOpen size={24} />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-300">
              Instructor Workspace
            </p>

            <h2 className="mt-1 text-xl font-extrabold">
              {editingCourse ? "Edit Course" : "Create New Course"}
            </h2>
          </div>
        </div>

        {editingCourse && (
          <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-300">
            Editing existing course
          </span>
        )}
      </div>

      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_280px]">
        <div className="space-y-7">
          {/* Basic information */}
          <section>
            <SectionHeading
              icon={<FileText size={18} />}
              title="Basic Information"
              description="Give your course a clear title and description."
            />

            <div className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="course-title"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Course Title <span className="text-red-500">*</span>
                </label>

                <input
                  id="course-title"
                  required
                  minLength={5}
                  maxLength={200}
                  value={form.title}
                  onChange={(event) => {
                    const title = event.target.value;

                    setForm((previous) => ({
                      ...previous,
                      title,
                      ...(editingCourse
                        ? {}
                        : { slug: generateSlug(title) }),
                    }));
                  }}
                  className={inputClass}
                  placeholder="Complete Web Development Bootcamp"
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  Use a descriptive title that explains your course.
                </p>
              </div>

              <div>
                <label
                  htmlFor="course-slug"
                  className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700"
                >
                  <Link2 size={15} />
                  Course URL Slug
                </label>

                <input
                  id="course-slug"
                  required
                  minLength={1}
                  value={form.slug}
                  onChange={(event) =>
                    updateField("slug", event.target.value)
                  }
                  className={inputClass}
                  placeholder="complete-web-development-bootcamp"
                />

                <p className="mt-1.5 break-all text-xs text-blue-600">
                  /courses/{form.slug || "your-course-slug"}
                </p>
              </div>

              <div>
                <label
                  htmlFor="course-description"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Course Description <span className="text-red-500">*</span>
                </label>

                <textarea
                  id="course-description"
                  required
                  minLength={20}
                  rows={6}
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  className={`${inputClass} resize-y leading-7`}
                  placeholder="Describe what students will learn, the skills they will develop, and what makes this course valuable..."
                />

                <p className="mt-1.5 text-right text-xs text-slate-400">
                  {form.description.length} characters
                </p>
              </div>
            </div>
          </section>

          <div className="border-t border-slate-100" />

          {/* Course settings */}
          <section>
            <SectionHeading
              icon={<Layers3 size={18} />}
              title="Course Settings"
              description="Set the category, difficulty and duration."
            />

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="course-category"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Category <span className="text-red-500">*</span>
                </label>

                <select
                  id="course-category"
                  required
                  value={form.categoryId}
                  onChange={(event) =>
                    updateField("categoryId", event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">Select Category</option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="course-level"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Difficulty Level
                </label>

                <select
                  id="course-level"
                  value={form.level}
                  onChange={(event) =>
                    updateField("level", event.target.value as CourseLevel)
                  }
                  className={inputClass}
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="course-price"
                  className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700"
                >
                  <IndianRupee size={15} />
                  Course Price (BDT)
                </label>

                <input
                  id="course-price"
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(event) =>
                    updateField("price", Number(event.target.value))
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="course-duration"
                  className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700"
                >
                  <Clock3 size={15} />
                  Duration (Hours)
                </label>

                <input
                  id="course-duration"
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={form.duration}
                  onChange={(event) =>
                    updateField("duration", Number(event.target.value))
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <div className="border-t border-slate-100" />

          {/* Thumbnail */}
          <section>
            <SectionHeading
              icon={<ImageIcon size={18} />}
              title="Course Thumbnail"
              description="Add an image to make your course stand out."
            />

            <div className="mt-5">
              <label
                htmlFor="course-thumbnail"
                className="mb-2 block text-sm font-bold text-slate-700"
              >
                Thumbnail Image URL
              </label>

              <input
                id="course-thumbnail"
                type="url"
                value={form.thumbnail}
                onChange={(event) =>
                  updateField("thumbnail", event.target.value)
                }
                className={inputClass}
                placeholder="https://example.com/course-image.jpg"
              />
            </div>
          </section>
        </div>

        {/* Live preview */}
        <aside>
          <div className="sticky top-6">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-700">
              <Eye size={17} className="text-blue-600" />
              Course Preview
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="relative aspect-video bg-slate-100">
                {previewImage ? (
                  <img
                    src={previewImage}
                    alt="Course thumbnail preview"
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-slate-300">
                    <ImageIcon size={36} />
                    <p className="mt-2 text-xs font-medium">
                      Image preview
                    </p>
                  </div>
                )}
              </div>

              <div className="p-4">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase text-blue-700">
                    {form.level}
                  </span>

                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">
                    {categories.find(
                      (category) => category.id === form.categoryId
                    )?.name || "Category"}
                  </span>
                </div>

                <h3 className="mt-3 line-clamp-2 font-extrabold text-slate-900">
                  {form.title || "Your course title"}
                </h3>

                <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-500">
                  {form.description || "Your course description will appear here."}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-lg font-extrabold text-blue-700">
                    ৳{Number(form.price || 0).toLocaleString("en-BD")}
                  </span>

                  <span className="text-xs font-medium text-slate-400">
                    {form.duration || 0} Hours
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-400">
              This is a preview of how your course information may appear to students.
            </p>
          </div>
        </aside>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-5 sm:px-8">
        {editingCourse && (
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={16} />
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={saving || categories.length === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
        >
          {saving ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}

          {saving
            ? "Saving Course..."
            : editingCourse
              ? "Save Changes"
              : "Create Course"}
        </button>
      </div>
    </form>
  );
}

function SectionHeading({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
        {icon}
      </div>

      <div>
        <h3 className="font-extrabold text-slate-900">{title}</h3>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}
