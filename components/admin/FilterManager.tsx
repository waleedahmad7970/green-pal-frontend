"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { AdminModal, inputClass } from "@/components/admin/ui";
import { createFilter, deleteFilter, updateFilter, type ProductFilter } from "@/lib/admin/services/productFilters";

type Draft = { _id?: string; name: string; options: { _id?: string; value: string }[] };

/**
 * The one place where store filters and their options are created, renamed and removed.
 * The product form picks from this list, so every product spells a filter the same way.
 * `onChanged` is called after every save so the page can reload the list and the products.
 */
export default function FilterManager({
  open,
  onClose,
  filters,
  onChanged,
}: {
  open: boolean;
  onClose: () => void;
  filters: ProductFilter[];
  onChanged: () => void | Promise<void>;
}) {
  const [draft, setDraft] = useState<Draft | null>(null); // the filter being added or edited
  const [newOption, setNewOption] = useState("");
  const [saving, setSaving] = useState(false);

  const startNew = () => {
    setDraft({ name: "", options: [] });
    setNewOption("");
  };
  const startEdit = (f: ProductFilter) => {
    setDraft({ _id: f._id, name: f.name, options: f.options.map((o) => ({ _id: o._id, value: o.value })) });
    setNewOption("");
  };

  const addOption = () => {
    const value = newOption.trim();
    if (!value || !draft) return;
    if (draft.options.some((o) => o.value.trim().toLowerCase() === value.toLowerCase())) {
      toast.error(`"${value}" is already in the list`);
      return;
    }
    setDraft({ ...draft, options: [...draft.options, { value }] });
    setNewOption("");
  };

  const save = async () => {
    if (!draft) return;
    const name = draft.name.trim();
    // an option typed but not yet added with the button still counts
    const typed = newOption.trim();
    const options = [...draft.options, ...(typed ? [{ value: typed }] : [])]
      .map((o) => ({ ...(o._id ? { _id: o._id } : {}), value: o.value.trim() }))
      .filter((o) => o.value);
    if (!name) return toast.error("Give the filter a name");
    if (options.length === 0) return toast.error("Add at least one option");

    setSaving(true);
    try {
      // apiClient already shows the server's success / error message; only the product count is extra
      if (draft._id) {
        const res = await updateFilter(draft._id, { name, options });
        if (res.productsChanged > 0)
          toast.success(`${res.productsChanged} product${res.productsChanged === 1 ? "" : "s"} updated.`);
      } else {
        await createFilter({ name, options });
      }
      setDraft(null);
      setNewOption("");
      await onChanged();
    } catch {
      // error message already shown by apiClient
    } finally {
      setSaving(false);
    }
  };

  const remove = async (f: ProductFilter) => {
    if (!window.confirm(`Delete the filter "${f.name}"? It will also be removed from every product that uses it.`)) return;
    try {
      const res = await deleteFilter(f._id);
      if (res.productsChanged > 0)
        toast.success(`Removed from ${res.productsChanged} product${res.productsChanged === 1 ? "" : "s"}.`);
      await onChanged();
    } catch {
      // error message already shown by apiClient
    }
  };

  const close = () => {
    setDraft(null);
    setNewOption("");
    onClose();
  };

  return (
    <AdminModal open={open} onClose={close} title={draft ? (draft._id ? "Edit filter" : "New filter") : "Manage filters"}>
      {!draft ? (
        <div>
          <p className="text-sm text-sand/60 font-body mb-5">
            These are the filters customers see on the store page. In the product form you pick from this list.
          </p>

          {filters.length === 0 ? (
            <p className="text-sm text-sand/50 font-body border border-dashed border-sand/15 rounded-lg p-4 text-center">
              No filters yet. Add your first one.
            </p>
          ) : (
            <ul className="space-y-3" data-testid="filter-list">
              {filters.map((f) => (
                <li key={f._id} className="border border-sand/10 rounded-lg p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-display font-semibold text-sand">{f.name}</div>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {f.options.map((o) => (
                          <span key={o._id || o.value} className="px-2 py-0.5 rounded-full bg-sand/10 text-sand/80 text-xs font-body">
                            {o.value}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-3 shrink-0 text-sm font-body">
                      <button type="button" onClick={() => startEdit(f)} className="text-sand/60 hover:text-signal transition-colors">
                        Edit
                      </button>
                      <button type="button" onClick={() => remove(f)} className="text-sand/60 hover:text-red-400 transition-colors">
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={startNew}
            className="mt-5 w-full bg-sand text-black px-5 py-2.5 rounded-lg font-display font-semibold hover:bg-white transition-colors"
          >
            + Add filter
          </button>
        </div>
      ) : (
        <div>
          <div className="mb-5">
            <span className="block text-sm text-sand/50 mb-1.5 font-body">Filter name</span>
            <input
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="e.g. Charging speed"
              maxLength={40}
              aria-label="Filter name"
              className={inputClass}
            />
          </div>

          <span className="block text-sm text-sand/50 mb-1.5 font-body">Options</span>
          <div className="space-y-2 mb-3">
            {draft.options.map((o, i) => (
              <div key={o._id || `new-${i}`} className="flex gap-2">
                <input
                  value={o.value}
                  onChange={(e) =>
                    setDraft({ ...draft, options: draft.options.map((x, n) => (n === i ? { ...x, value: e.target.value } : x)) })
                  }
                  maxLength={60}
                  aria-label={`Option ${i + 1}`}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, options: draft.options.filter((_, n) => n !== i) })}
                  className="text-red-400 hover:text-red-300 text-sm font-body px-2 shrink-0"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={newOption}
              onChange={(e) => setNewOption(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addOption();
                }
              }}
              placeholder="New option, e.g. 48A Fast"
              maxLength={60}
              aria-label="New option"
              className={inputClass}
            />
            <button
              type="button"
              onClick={addOption}
              className="bg-sand/10 border border-sand/15 text-sand px-4 rounded-lg text-sm font-body hover:bg-sand/20 transition-colors shrink-0"
            >
              Add
            </button>
          </div>

          {draft._id && (
            <p className="text-xs text-sand/50 font-body mt-4">
              Changing a name here changes it on every product. Removing an option removes it from the products that
              use it.
            </p>
          )}

          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={() => setDraft(null)} className="text-sand/60 hover:text-sand text-sm font-body px-3">
              Back
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="bg-signal text-black px-6 py-2.5 rounded-lg font-body font-medium hover:bg-signal/80 transition-colors disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save filter"}
            </button>
          </div>
        </div>
      )}
    </AdminModal>
  );
}
