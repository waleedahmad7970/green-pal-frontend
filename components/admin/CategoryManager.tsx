"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { AdminModal, inputClass } from "@/components/admin/ui";
import { createCategory, deleteCategory, updateCategory, type ProductCategory } from "@/lib/admin/services/productCategories";

/**
 * The one place where product categories are created, renamed and removed.
 * The product form picks from this list, so every product spells a category the same way.
 * `onChanged` is called after every save so the page can reload the list and the products.
 */
export default function CategoryManager({
  open,
  onClose,
  categories,
  onChanged,
}: {
  open: boolean;
  onClose: () => void;
  categories: ProductCategory[];
  onChanged: () => void | Promise<void>;
}) {
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [busy, setBusy] = useState(false);

  // apiClient already shows the server's success / error message, so only extra info is shown here
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
      await onChanged();
    } catch {
      // error message already shown by apiClient
    } finally {
      setBusy(false);
    }
  };

  const add = () => {
    const name = newName.trim();
    if (!name) return toast.error("Type a category name");
    run(async () => {
      await createCategory(name);
      setNewName("");
    });
  };

  const saveRename = (c: ProductCategory) => {
    const name = editName.trim();
    if (!name) return toast.error("Type a category name");
    if (name === c.name) return setEditingId(null);
    run(async () => {
      const res = await updateCategory(c._id, name);
      if (res.productsChanged > 0)
        toast.success(`${res.productsChanged} product${res.productsChanged === 1 ? "" : "s"} updated.`);
      setEditingId(null);
    });
  };

  const remove = (c: ProductCategory) => {
    if (!window.confirm(`Delete the category "${c.name}"?`)) return;
    run(async () => {
      await deleteCategory(c._id);
    });
  };

  const close = () => {
    setEditingId(null);
    setNewName("");
    onClose();
  };

  return (
    <AdminModal open={open} onClose={close} title="Manage categories">
      <p className="text-sm text-sand/60 font-body mb-5">
        In the product form you pick the category from this list. Renaming one here renames it on every product.
      </p>

      {categories.length === 0 ? (
        <p className="text-sm text-sand/50 font-body border border-dashed border-sand/15 rounded-lg p-4 text-center">
          No categories yet. Add your first one below.
        </p>
      ) : (
        <ul className="divide-y divide-sand/10 border border-sand/10 rounded-lg" data-testid="category-list">
          {categories.map((c) => (
            <li key={c._id} className="flex items-center gap-3 px-4 py-3">
              {editingId === c._id ? (
                <>
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveRename(c);
                      if (e.key === "Escape") {
                        e.stopPropagation();
                        setEditingId(null);
                      }
                    }}
                    maxLength={80}
                    autoFocus
                    aria-label="Category name"
                    className={inputClass}
                  />
                  <button type="button" disabled={busy} onClick={() => saveRename(c)} className="text-signal text-sm font-body shrink-0 disabled:opacity-50">
                    Save
                  </button>
                  <button type="button" onClick={() => setEditingId(null)} className="text-sand/60 hover:text-sand text-sm font-body shrink-0">
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <div className="flex-1 min-w-0">
                    <div className="font-body text-sand truncate">{c.name}</div>
                    <div className="text-xs text-sand/40 font-body">
                      {c.productCount ? `${c.productCount} product${c.productCount === 1 ? "" : "s"}` : "No products"}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(c._id);
                      setEditName(c.name);
                    }}
                    className="text-sand/60 hover:text-signal text-sm font-body shrink-0 transition-colors"
                  >
                    Rename
                  </button>
                  <button
                    type="button"
                    disabled={busy || !!c.productCount}
                    title={c.productCount ? "Move its products to another category first" : undefined}
                    onClick={() => remove(c)}
                    className="text-sand/60 hover:text-red-400 text-sm font-body shrink-0 transition-colors disabled:opacity-30 disabled:hover:text-sand/60 disabled:cursor-not-allowed"
                  >
                    Delete
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2 mt-5">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder="New category, e.g. Home Chargers"
          maxLength={80}
          aria-label="New category"
          className={inputClass}
        />
        <button
          type="button"
          disabled={busy}
          onClick={add}
          className="bg-sand text-black px-5 rounded-lg font-display font-semibold hover:bg-white transition-colors shrink-0 disabled:opacity-50"
        >
          Add
        </button>
      </div>
      <p className="text-xs text-sand/40 font-body mt-3">A category that still has products cannot be deleted.</p>
    </AdminModal>
  );
}
