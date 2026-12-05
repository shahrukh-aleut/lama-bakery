import { useState } from "react";
import { Check, CloudUpload, LoaderCircle, TriangleAlert, Upload, X } from "lucide-react";
import { imageUrl, FALLBACK_IMAGE } from "../lib/api";
import { kilobytes } from "../lib/image";

const box = "relative h-28 w-28 overflow-hidden rounded-xl border bg-white";
const removeButton =
  "absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white hover:bg-red-600 disabled:opacity-0";

/* What each picked photo is doing right now: [text, colour, icon] */
const STATE = {
  preparing: ["Preparing", "bg-black/65", LoaderCircle],
  ready: ["Ready", "bg-[#D8901C]", Upload],
  uploading: ["Uploading", "bg-[#6B3012]", LoaderCircle],
  done: ["Uploaded", "bg-green-700", Check],
  failed: ["Failed", "bg-red-700", TriangleAlert],
};

/*
 * Small photo boxes: photos already saved, the photo waiting to be uploaded,
 * or a box to pick or drop one. Only one photo is uploaded at a time.
 */
export default function PhotoPicker({ saved, items, busy, onAdd, onRemoveItem, onRemoveSaved, onMakeMain }) {
  const [over, setOver] = useState(false);
  const problems = items.filter((i) => i.error);

  const drop = (event) => {
    event.preventDefault();
    setOver(false);
    if (!busy) onAdd([...event.dataTransfer.files]);
  };

  return (
    <fieldset>
      <legend className="text-sm font-semibold text-cocoa">Photo</legend>
      <p className="mb-2 text-xs text-text-light">
        One photo at a time: JPG, JPEG, PNG, WEBP, GIF, BMP, AVIF, SVG or any other your browser can open. It is made smaller than 100 KB automatically.
      </p>

      <div className="flex flex-wrap items-start gap-3">
        {saved.map((img, i) => (
          <figure key={img.id} className="flex w-28 flex-col items-center gap-1">
            <div className={`${box} border-bakery`}>
              <img src={imageUrl(img.imageUrl)} alt={`Product photo ${i + 1}`} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMAGE; }} className="h-full w-full object-cover" />
              <span title="Uploaded" className="absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-green-700 text-white">
                <Check className="h-4 w-4" aria-label="Uploaded" />
              </span>
              <button type="button" disabled={busy} onClick={() => onRemoveSaved(img.id)} aria-label={`Remove photo ${i + 1}`} className={removeButton}>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {i === 0 ? (
              <span className="flex min-h-[32px] items-center text-xs font-bold text-green-700">Main photo</span>
            ) : (
              <button type="button" disabled={busy} onClick={() => onMakeMain(img.id)} className="min-h-[32px] px-1 text-xs font-semibold text-chocolate">Make main</button>
            )}
          </figure>
        ))}

        {items.map((item) => {
          const [label, colour, Icon] = STATE[item.status];
          const spinning = item.status === "preparing" || item.status === "uploading";
          return (
            <figure key={item.key} data-status={item.status} className="flex w-28 flex-col items-center gap-1">
              <div className={`${box} ${item.status === "failed" ? "border-red-500" : "border-dashed border-[#D8901C]"}`}>
                {item.preview ? (
                  <img src={item.preview} alt={item.name} className={`h-full w-full object-cover ${spinning ? "opacity-50" : ""}`} />
                ) : (
                  <span className="flex h-full w-full items-center justify-center bg-[#FBF5EC] px-1 text-center text-[11px] text-text-light [overflow-wrap:anywhere]">{item.name}</span>
                )}
                <span role="status" className={`absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 py-1 text-[11px] font-bold text-white ${colour}`}>
                  <Icon className={`h-3.5 w-3.5 ${spinning ? "animate-spin" : ""}`} aria-hidden="true" />
                  {label}
                </span>
                <button type="button" disabled={busy} onClick={() => onRemoveItem(item.key)} aria-label={`Remove ${item.name}`} className={removeButton}>
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <span className="min-h-[32px] text-center text-[11px] leading-tight text-text-light">
                {item.size ? (item.size < item.originalSize ? `${kilobytes(item.originalSize)} → ${kilobytes(item.size)}` : kilobytes(item.size)) : kilobytes(item.originalSize)}
              </span>
            </figure>
          );
        })}

        {items.length === 0 && (
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={drop}
            className={`flex h-28 w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed text-chocolate transition-colors focus-within:ring-2 focus-within:ring-[#D8901C] ${over ? "border-[#D8901C] bg-[#FBEEDD]" : "border-[#EAD5BC] bg-[#FBF5EC] hover:bg-[#FBEEDD]"}`}
          >
            <CloudUpload className="h-8 w-8" aria-hidden="true" />
            <span className="text-xs font-bold">Upload photo</span>
            <input
              type="file"
              accept="image/*,.heic,.heif"
              disabled={busy}
              onChange={(e) => {
                onAdd([...e.target.files]);
                e.target.value = ""; // the same file can be picked again
              }}
              className="sr-only"
            />
          </label>
        )}
      </div>

      {problems.map((item) => (
        <p key={item.key} role="alert" className="mt-2 text-sm font-medium text-red-700">{item.error}</p>
      ))}
    </fieldset>
  );
}
