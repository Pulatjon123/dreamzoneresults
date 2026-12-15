/**
 * Reads an image file, downsizes it and returns a JPEG data URL.
 * Keeps photos small enough for browser storage in the prototype; in production upload to storage instead.
 */
export async function compressImage(file: File, maxSize: number, quality = 0.82): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Only image files (JPG, PNG, WEBP) are accepted');
  if (file.size > 15 * 1024 * 1024) throw new Error('File is too large (max 15 MB)');
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Could not read the image'));
      i.src = url;
    });
    const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}
