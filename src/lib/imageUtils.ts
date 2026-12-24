const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_RAW_BYTES = 8 * 1024 * 1024; // 8 MB input cap
const MAX_DIMENSION = 900;
const MAX_OUTPUT_CHARS = 260_000; // ~195 KB base64 safe for localStorage

export interface CompressImageResult {
  ok: boolean;
  dataUrl?: string;
  sizeKB?: number;
  error?: string;
}

export async function compressImageFile(file: File): Promise<CompressImageResult> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      ok: false,
      error: 'Please upload a JPG, PNG, or WebP image.',
    };
  }

  if (file.size > MAX_RAW_BYTES) {
    return {
      ok: false,
      error: 'Image is too large (max 8 MB before compression).',
    };
  }

  try {
    const objectUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to decode image'));
      el.src = objectUrl;
    });
    URL.revokeObjectURL(objectUrl);

    let { width, height } = img;
    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      if (width >= height) {
        height = Math.round((height * MAX_DIMENSION) / width);
        width = MAX_DIMENSION;
      } else {
        width = Math.round((width * MAX_DIMENSION) / height);
        height = MAX_DIMENSION;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { ok: false, error: 'Could not process image in this browser.' };
    }

    ctx.drawImage(img, 0, 0, width, height);

    let quality = 0.76;
    let dataUrl = canvas.toDataURL('image/jpeg', quality);

    while (dataUrl.length > MAX_OUTPUT_CHARS && quality > 0.35) {
      quality -= 0.1;
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }

    if (dataUrl.length > MAX_OUTPUT_CHARS) {
      // One more downscale pass
      const scale = 0.7;
      canvas.width = Math.max(320, Math.round(width * scale));
      canvas.height = Math.max(240, Math.round(height * scale));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      dataUrl = canvas.toDataURL('image/jpeg', 0.65);
    }

    if (dataUrl.length > 350_000) {
      return {
        ok: false,
        error: 'Compressed image still exceeds the safe local storage limit. Try a smaller photo.',
      };
    }

    const approxBytes = Math.round((dataUrl.length * 3) / 4);
    return {
      ok: true,
      dataUrl,
      sizeKB: Math.max(1, Math.round(approxBytes / 1024)),
    };
  } catch {
    return {
      ok: false,
      error: 'Could not read that image file. Please try another photo.',
    };
  }
}
