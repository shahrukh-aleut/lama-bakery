/*
 * Turns any photo the admin picks into a light file for the shop:
 * at most 100 KB, as WebP (or JPEG where the browser cannot write WebP).
 * Every format the browser can open is accepted.
 */
export const MAX_UPLOAD = 100 * 1024;
const AS_IS = /^image\/(jpeg|png|webp|gif)$/; // formats the server stores
const SIDES = [1200, 1000, 850, 700, 560, 440, 340, 240];
const QUALITIES = [0.82, 0.72, 0.62, 0.52];

export const kilobytes = (bytes) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

/* SVG and a few other formats open only through an <img> */
const viaImageTag = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () =>
      resolve({
        source: img,
        width: img.naturalWidth || 1200,
        height: img.naturalHeight || 1200,
        done: () => URL.revokeObjectURL(url),
      });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable"));
    };
    img.src = url;
  });

const open = async (file) => {
  try {
    const bitmap = await createImageBitmap(file);
    return { source: bitmap, width: bitmap.width, height: bitmap.height, done: () => bitmap.close() };
  } catch {
    return viaImageTag(file);
  }
};

const draw = (photo, side, type, quality) => {
  const scale = Math.min(1, side / Math.max(photo.width, photo.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(photo.width * scale));
  canvas.height = Math.max(1, Math.round(photo.height * scale));
  const context = canvas.getContext("2d");
  if (type === "image/jpeg") {
    context.fillStyle = "#ffffff"; // JPEG has no transparency
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.imageSmoothingQuality = "high";
  context.drawImage(photo.source, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
};

/* The sharpest version that fits within the limit */
const shrink = async (photo) => {
  let type = "image/webp";
  for (const side of SIDES) {
    for (const quality of QUALITIES) {
      // each attempt must wait for the one before it
      let blob = await draw(photo, side, type, quality);
      if (blob && blob.type !== type) {
        type = "image/jpeg";
        blob = await draw(photo, side, type, quality);
      }
      if (blob && blob.size <= MAX_UPLOAD) return blob;
    }
  }
  return null;
};

export async function prepareImage(file) {
  let photo;
  try {
    photo = await open(file);
  } catch {
    const hint = /\.(heic|heif)$/i.test(file.name)
      ? "This browser cannot read iPhone HEIC photos. Save it as JPG and upload again."
      : "Please use a JPG, PNG or WEBP photo.";
    throw new Error(`"${file.name}" could not be opened. ${hint}`);
  }
  try {
    if (file.size <= MAX_UPLOAD && AS_IS.test(file.type)) return file;
    const blob = await shrink(photo);
    if (!blob) throw new Error(`"${file.name}" could not be made small enough.`);
    const extension = blob.type === "image/webp" ? "webp" : "jpg";
    return new File([blob], `${file.name.replace(/\.\w+$/, "") || "photo"}.${extension}`, { type: blob.type });
  } finally {
    photo.done();
  }
}
