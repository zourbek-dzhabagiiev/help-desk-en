import { CUSTOM_PHOTO_KEY } from '@/shared/lib/ui-prefs';

const ALLOWED_TYPES = ['image/jpeg', 'image/webp', 'image/png'];
const MAX_BYTES = 15 * 1024 * 1024;
const MAX_SIDE = 1600;
const JPEG_QUALITY = 0.78;

/* A custom background is stored in localStorage as a downscaled JPEG. Throws if the file is unsuitable. */
export async function saveCustomPhoto(file: File): Promise<void> {
  if (!ALLOWED_TYPES.includes(file.type) || file.size > MAX_BYTES) {
    throw new Error('Unsupported file');
  }
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No canvas');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  localStorage.setItem(CUSTOM_PHOTO_KEY, canvas.toDataURL('image/jpeg', JPEG_QUALITY));
}
