import { useEffect, useRef, useState } from "react";
import PhotoPicker from "./PhotoPicker";
import FormPopup from "./FormPopup";
import { prepareImage } from "../lib/image";
import { gramsToPounds, poundsToGrams, sortedImages } from "../lib/format";
import { input } from "../lib/ui";

const toRows = (product) =>
  product?.variants?.length
    ? [...product.variants]
        .sort((a, b) => a.weightGrams - b.weightGrams)
        .map((v) => ({
          id: v.id,
          grams: v.weightGrams,
          pounds: String(gramsToPounds(v.weightGrams)),
          price: String(Number(v.price)),
          isActive: v.isActive,
        }))
    : [
        { pounds: "1", price: "", isActive: true },
        { pounds: "2", price: "", isActive: true },
        { pounds: "3", price: "", isActive: true },
      ];

/* Add a product, or edit an existing one. Everything is saved to the database. */
export default function ProductForm({ product, defaultCategory, request, onSaved, onClose }) {
  const [saved, setSaved] = useState(product);
  const [name, setName] = useState(product?.name || "");
  const [description, setDescription] = useState(product?.description || "");
  const [category, setCategory] = useState(product?.category || defaultCategory);
  const [price, setPrice] = useState(product?.price ? String(Number(product.price)) : "");
  const [rows, setRows] = useState(() => toRows(product));
  const [items, setItems] = useState([]); // photos waiting to be uploaded
  const previews = useRef(new Set());
  const count = useRef(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isCake = category === "CAKES";

  const setRow = (index, field, value) =>
    setRows((list) => list.map((r, i) => (i === index ? { ...r, [field]: value } : r)));

  // free the preview pictures when the form closes
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const change = (key, values) => setItems((list) => list.map((i) => (i.key === key ? { ...i, ...values } : i)));
  const preview = (file) => {
    const url = URL.createObjectURL(file);
    previews.current.add(url);
    return url;
  };

  /* One photo at a time: it gets its own box and is made small straight away */
  const addPhoto = async (picked) => {
    const [original] = picked;
    if (!original) return;
    setError(picked.length > 1 ? "Only one photo can be uploaded at a time. The first one was added." : "");
    count.current += 1;
    const key = count.current;
    setItems([{ key, name: original.name, originalSize: original.size, status: "preparing" }]);
    try {
      const file = await prepareImage(original);
      change(key, { status: "ready", file, size: file.size, preview: preview(file) });
    } catch (err) {
      change(key, { status: "failed", error: err.message });
    }
  };

  const removeItem = (key) => {
    setError("");
    setItems((list) => list.filter((i) => i.key !== key));
  };

  /* Reload from the server so a retry never repeats what already succeeded */
  const reload = async (id) => {
    const list = await request(`/admin/products?limit=100&search=${encodeURIComponent(name.trim())}`);
    const found = list.data.find((p) => p.id === id);
    if (found) {
      setSaved(found);
      setRows(toRows(found));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (items.some((i) => i.status === "failed" && !i.file)) {
      setError("Remove the photo that could not be opened (red box), then save again.");
      return;
    }
    setBusy(true);
    setError("");
    let current = saved;
    let sending = null;
    try {
      const variants = rows.map((r) => ({
        id: r.id,
        // an unchanged weight keeps its exact stored grams
        weightGrams:
          r.grams && r.pounds === String(gramsToPounds(r.grams)) ? r.grams : poundsToGrams(r.pounds),
        price: Number(r.price),
        isActive: r.isActive,
      }));

      if (!current) {
        const body = { name, description, category };
        if (isCake) {
          body.variants = variants.map(({ weightGrams, price: p, isActive }) => ({ weightGrams, price: p, isActive }));
        }
        else body.price = Number(price);
        current = (await request("/admin/products", { method: "POST", body })).data;
        setSaved(current);
        setRows(toRows(current));
      } else {
        const body = { name, description, category };
        if (!isCake) body.price = Number(price);
        await request(`/admin/products/${current.id}`, { method: "PUT", body });
        if (isCake) {
          for (const { id, ...values } of variants) {
            // eslint-disable-next-line no-await-in-loop
            await request(id ? `/admin/products/variants/${id}` : `/admin/products/${current.id}/variants`, {
              method: id ? "PUT" : "POST",
              body: values,
            });
          }
        }
      }

      const uploads = items.filter((i) => i.file && i.status !== "done");
      for (const item of uploads) {
        sending = item.key;
        change(item.key, { status: "uploading", error: "" });
        const data = new FormData();
        data.append("images", item.file);
        // eslint-disable-next-line no-await-in-loop
        await request(`/admin/products/${current.id}/images`, { method: "POST", body: data });
        change(item.key, { status: "done" }); // a retry skips it
        sending = null;
      }
      // leave the green "Uploaded" marks on screen for a moment
      if (uploads.length) await new Promise((resolve) => window.setTimeout(resolve, 900));
      onSaved(`${name} saved`);
    } catch (err) {
      setError(err.message);
      if (sending !== null) change(sending, { status: "failed" });
      // uploaded photos now come from the server, so their waiting boxes can go
      if (current) {
        await reload(current.id)
          .then(() => setItems((list) => list.filter((i) => i.status !== "done")))
          .catch(() => undefined);
      }
      setBusy(false);
    }
  };

  const makeMain = async (imageId) => {
    setError("");
    try {
      await request(`/admin/products/${saved.id}/images/${imageId}/primary`, { method: "PATCH" });
      setSaved((p) => ({
        ...p,
        images: [
          p.images.find((i) => i.id === imageId),
          ...sortedImages(p).filter((i) => i.id !== imageId),
        ].map((image, displayOrder) => ({ ...image, displayOrder })),
      }));
    } catch (err) {
      setError(err.message);
    }
  };

  const removeImage = async (imageId) => {
    if (!window.confirm("Remove this photo?")) return;
    setError("");
    try {
      await request(`/admin/products/${saved.id}/images/${imageId}`, { method: "DELETE" });
      setSaved((p) => ({ ...p, images: p.images.filter((i) => i.id !== imageId) }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <FormPopup
      title={saved ? "Edit product" : "Add product"}
      submitLabel="Save product"
      busy={busy}
      blocked={items.some((i) => i.status === "preparing")}
      error={error}
      onSubmit={submit}
      onClose={onClose}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-cocoa">
          Name
          <input required minLength={2} maxLength={200} value={name} onChange={(e) => setName(e.target.value)} className={`${input} mt-1`} />
        </label>
        <label className="text-sm font-semibold text-cocoa">
          Category
          <select value={category} disabled={Boolean(saved)} onChange={(e) => setCategory(e.target.value)} className={`${input} mt-1`}>
            <option value="ACCESSORIES">Accessories</option>
            <option value="CAKES">Cakes</option>
          </select>
        </label>
      </div>

      <label className="block text-sm font-semibold text-cocoa">
        Description
        <textarea rows={3} maxLength={5000} value={description} onChange={(e) => setDescription(e.target.value)} className={`${input} mt-1`} />
      </label>

      {isCake ? (
        <fieldset className="space-y-2">
          <legend className="mb-1 text-sm font-semibold text-cocoa">Weights (Pound) and prices</legend>
          {rows.map((row, i) => (
            <div key={row.id || `new-${i}`} className="flex flex-wrap items-center gap-2">
              <input type="number" required min={0.25} step="any" value={row.pounds} onChange={(e) => setRow(i, "pounds", e.target.value)} placeholder="Pound" aria-label="Weight in pounds" className={`${input} !w-24 sm:!w-32`} />
              <span className="text-sm">Pound · ₹</span>
              <input type="number" required min={1} step="0.01" value={row.price} onChange={(e) => setRow(i, "price", e.target.value)} placeholder="Price" aria-label="Price in rupees" className={`${input} !w-24 sm:!w-32`} />
              <label className="flex min-h-[40px] items-center gap-2 text-xs font-semibold text-cocoa">
                <input type="checkbox" className="h-5 w-5" checked={row.isActive} onChange={(e) => setRow(i, "isActive", e.target.checked)} />
                Available
              </label>
              {!row.id && rows.length > 1 && (
                <button type="button" onClick={() => setRows((list) => list.filter((_, x) => x !== i))} className="min-h-[40px] px-2 text-xs font-semibold text-red-600">
                  Remove
                </button>
              )}
            </div>
          ))}
          <button type="button" onClick={() => setRows((list) => [...list, { pounds: "", price: "", isActive: true }])} className="min-h-[40px] text-xs font-bold text-chocolate">
            + Add weight
          </button>
        </fieldset>
      ) : (
        <label className="block text-sm font-semibold text-cocoa">
          Price (₹)
          <input type="number" required min={1} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={`${input} mt-1 !w-40 block`} />
        </label>
      )}

      <PhotoPicker
        saved={saved?.images?.length ? sortedImages(saved) : []}
        items={items}
        busy={busy}
        onAdd={addPhoto}
        onRemoveItem={removeItem}
        onRemoveSaved={removeImage}
        onMakeMain={makeMain}
      />

    </FormPopup>
  );
}
