// Lokale Bildbehandlung – ersetzt base44.integrations.Core.UploadFile.
// Bilder werden im Browser verkleinert und als DataURL gespeichert
// (Basis für localStorage: Buchungsfotos, Logo, Service-Icons).
const MAX_SIDE = 1280;
const MAX_BYTES = 900 * 1024; // Zielgröße je Bild, um localStorage zu schonen

export async function fileToDataUrl(file) {
  const bitmap = await loadImage(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, w, h);
  if (bitmap.close) bitmap.close();

  let quality = 0.82;
  let url = canvas.toDataURL("image/jpeg", quality);
  while (url.length > MAX_BYTES && quality > 0.4) {
    quality -= 0.15;
    url = canvas.toDataURL("image/jpeg", quality);
  }
  return url;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve(img);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      reject(new Error("Bild konnte nicht gelesen werden."));
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}
