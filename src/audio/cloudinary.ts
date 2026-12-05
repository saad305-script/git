import type { SfxCategory } from './catalog';

const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/mp4', 'audio/aac']);

export type CloudinaryAudioAsset = {
  public_id: string;
  secure_url: string;
  format: string;
  bytes: number;
  resource_type: string;
  original_filename?: string;
};

export type CloudinaryUploadConfig = {
  cloudName: string;
  unsignedPreset: string;
};

/** Uploads one sound effect using a Cloudinary unsigned preset. Never put api_secret in browser code. */
export async function uploadSfxToCloudinary(
  file: File,
  config: CloudinaryUploadConfig,
  category: SfxCategory,
): Promise<CloudinaryAudioAsset> {
  if (!config.cloudName || !config.unsignedPreset) {
    throw new Error('أكمل إعداد اسم Cloudinary واسم إعداد الرفع أولاً.');
  }
  if (file.size > MAX_AUDIO_BYTES) throw new Error('حجم الملف أكبر من 25 ميغابايت.');
  if (!ALLOWED_TYPES.has(file.type) && !/\.(mp3|wav|ogg|m4a|aac)$/i.test(file.name)) {
    throw new Error('صيغة الصوت غير مدعومة. استخدم MP3 أو WAV أو OGG أو M4A أو AAC.');
  }

  const form = new FormData();
  form.append('file', file);
  form.append('upload_preset', config.unsignedPreset);
  form.append('folder', 'motion-studio/sfx');
  form.append('tags', `motion-studio-sfx,${category}`);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/video/upload`,
    { method: 'POST', body: form },
  );
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.error?.message || 'تعذر رفع الملف إلى Cloudinary.');
  }
  return payload as CloudinaryAudioAsset;
}

/** Prefer the uploaded Cloudinary asset when the generated manifest exists; otherwise use the bundled WAV. */
export async function resolveSfxUrl(cueId: string, fallbackUrl: string): Promise<string> {
  try {
    const response = await fetch('/sfx/cloudinary-manifest.json', {cache: 'no-store'});
    if (!response.ok) return fallbackUrl;
    const manifest = await response.json();
    const asset = manifest.assets?.find((item: {id?: string; secure_url?: string}) => item.id === cueId);
    return typeof asset?.secure_url === 'string' ? asset.secure_url : fallbackUrl;
  } catch {
    return fallbackUrl;
  }
}
