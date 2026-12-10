const MAX_BYTES = 4 * 1024 * 1024;
const MAX_DIMENSION = 2000;

const MIME_ALIASES: Record<string, string> = {
  'image/jpg': 'image/jpeg',
  'image/pjpeg': 'image/jpeg',
  'image/x-png': 'image/png',
};

const ALLOWED = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

function normalizeType(type: string): string {
  return MIME_ALIASES[type.toLowerCase()] || type;
}

const EXTENSION_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
};

function guessMimeFromName(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() || '';
  return EXTENSION_TYPES[ext] || '';
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read this image. Try another file.'));
    };
    img.src = url;
  });
}

async function encode(
  image: HTMLImageElement,
  width: number,
  height: number,
  type: 'image/webp' | 'image/jpeg',
  quality: number
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not process this image.');
  ctx.drawImage(image, 0, 0, width, height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else if (type === 'image/jpeg') reject(new Error('Could not encode this image.'));
        else encode(image, width, height, 'image/jpeg', quality).then(resolve, reject);
      },
      type,
      quality
    );
  });
}

export async function prepareImageFile(file: File): Promise<File> {
  const declaredType = normalizeType(file.type);
  const inferredType = guessMimeFromName(file.name);
  const type =
    declaredType && declaredType !== 'application/octet-stream'
      ? declaredType
      : inferredType || declaredType;

  if (!type.startsWith('image/')) {
    throw new Error('Only image files are allowed.');
  }
  if (type === 'image/svg+xml') {
    throw new Error('SVG images are not supported. Please use JPG, PNG or WebP.');
  }
  if (type === 'image/heic' || type === 'image/heif') {
    throw new Error('HEIC/HEIF images are not supported. Please use JPG or PNG.');
  }
  if (!ALLOWED.has(type)) {
    throw new Error('Unsupported image type. Please use JPG, PNG, WebP or GIF.');
  }

  const image = await loadImage(file);
  const largest = Math.max(image.width, image.height);

  // Small, reasonably sized files can go straight to storage.
  if (file.size <= MAX_BYTES && largest <= MAX_DIMENSION) {
    const currentType = normalizeType(file.type);
    if (currentType === type) return file;
    return new File([file], file.name, {
      type,
      lastModified: file.lastModified,
    });
  }

  const scale = Math.min(1, MAX_DIMENSION / largest);
  let width = Math.max(1, Math.round(image.width * scale));
  let height = Math.max(1, Math.round(image.height * scale));
  let encodingType: 'image/webp' | 'image/jpeg' = 'image/webp';
  let quality = 0.85;

  let blob = await encode(image, width, height, encodingType, quality);
  let attempts = 0;

  while (blob.size > MAX_BYTES && attempts < 8) {
    if (encodingType === 'image/webp') {
      encodingType = 'image/jpeg';
      quality = 0.8;
    } else {
      quality = Math.max(0.5, quality - 0.1);
      if (quality <= 0.5) {
        width = Math.max(1, Math.floor(width * 0.85));
        height = Math.max(1, Math.floor(height * 0.85));
      }
    }
    blob = await encode(image, width, height, encodingType, quality);
    attempts += 1;
  }

  if (blob.size > MAX_BYTES) {
    throw new Error('Image is still too large. Please choose a smaller image.');
  }

  const extension = encodingType === 'image/jpeg' ? 'jpg' : 'webp';
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
  return new File([blob], `${baseName}-${Date.now()}.${extension}`, {
    type: encodingType,
    lastModified: Date.now(),
  });
}
