import JSZip from 'jszip';
import { APP_MODULE_FILES } from './appModule';
import { ROOT_AND_TEMPLATE_FILES } from './rootAndTemplate';
import { AndroidProjectFile } from './types';

export const ALL_ANDROID_PROJECT_FILES: AndroidProjectFile[] = [
  ...ROOT_AND_TEMPLATE_FILES,
  ...APP_MODULE_FILES,
];

/**
 * Generates a real valid square PNG icon as binary Uint8Array using Canvas.
 */
export async function generatePngIconBytes(
  label: string,
  bgColor = '#52194C',
  size = 512
): Promise<Uint8Array> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is not available.');
  }

  // Rounded square background
  const radius = size * 0.22;
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(size - radius, 0);
  ctx.quadraticCurveTo(size, 0, size, radius);
  ctx.lineTo(size, size - radius);
  ctx.quadraticCurveTo(size, size, size - radius, size);
  ctx.lineTo(radius, size);
  ctx.quadraticCurveTo(0, size, 0, size - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.closePath();
  ctx.fill();

  // Inner subtle border ring
  const inset = size * 0.09;
  const innerRadius = radius * 0.72;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = Math.max(4, Math.round(size * 0.02));
  ctx.beginPath();
  ctx.moveTo(inset + innerRadius, inset);
  ctx.lineTo(size - inset - innerRadius, inset);
  ctx.quadraticCurveTo(size - inset, inset, size - inset, inset + innerRadius);
  ctx.lineTo(size - inset, size - inset - innerRadius);
  ctx.quadraticCurveTo(size - inset, size - inset, size - inset - innerRadius, size - inset);
  ctx.lineTo(inset + innerRadius, size - inset);
  ctx.quadraticCurveTo(inset, size - inset, inset, size - inset - innerRadius);
  ctx.lineTo(inset, inset + innerRadius);
  ctx.quadraticCurveTo(inset, inset, inset + innerRadius, inset);
  ctx.closePath();
  ctx.stroke();

  // Crisp letter glyph
  const glyph = (label.trim().charAt(0) || 'W').toUpperCase();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${Math.round(size * 0.44)}px "IBM Plex Sans Arabic", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(glyph, size / 2, size / 2 + size * 0.02);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error('Failed to encode PNG icon.'));
    }, 'image/png');
  });

  return new Uint8Array(await blob.arrayBuffer());
}

/**
 * Generates a real PNG data URL for live preview and icon conversion.
 */
export async function generatePngIconDataUrl(
  label: string,
  bgColor = '#52194C',
  size = 256
): Promise<string> {
  const bytes = await generatePngIconBytes(label, bgColor, size);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `data:image/png;base64,${btoa(binary)}`;
}

/**
 * Converts an uploaded image file to a cropped 512x512 square PNG data URL.
 */
export function convertImageFileToPngDataUrl(file: File, size = 512): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذّرت قراءة ملف الصورة.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('الملف المحدد ليس صورة صالحة.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D غير متاح.'));
          return;
        }
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export const DEFAULT_APP_ICON_PATH = '/assets/web2apk_icon.png';

async function fetchIconBytes(url: string): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('تعذّر تحميل أيقونة التطبيق الافتراضية.');
  }
  return new Uint8Array(await response.arrayBuffer());
}

export async function downloadAndroidProjectZip(options?: {
  templateConfig?: {
    url: string;
    appName: string;
    enableZoom: boolean;
    allowHttp: boolean;
  };
  templateIconDataUrl?: string;
}): Promise<number> {
  const zip = new JSZip();
  const root = zip.folder('Web2APK');
  if (!root) {
    throw new Error('تعذّر إنشاء أرشيف المشروع.');
  }

  for (const file of ALL_ANDROID_PROJECT_FILES) {
    if (file.path === 'template/src/main/assets/config.json' && options?.templateConfig) {
      root.file(file.path, `${JSON.stringify(options.templateConfig, null, 2)}\n`);
    } else {
      root.file(file.path, file.content);
    }
  }

  // Exact attached 512x512 PNG icon for Web2APK itself (:app)
  const builderIconBytes = await fetchIconBytes(DEFAULT_APP_ICON_PATH).catch(() =>
    generatePngIconBytes('W', '#52194C', 512)
  );
  // Keep generated apps' template default icon separate from Web2APK's own icon
  const templateIconBytes = options?.templateIconDataUrl?.startsWith('data:')
    ? dataUrlToBytes(options.templateIconDataUrl)
    : options?.templateIconDataUrl && options.templateIconDataUrl !== DEFAULT_APP_ICON_PATH
      ? await fetchIconBytes(options.templateIconDataUrl).catch(() =>
          generatePngIconBytes('W', '#52194C', 512)
        )
      : await generatePngIconBytes('W', '#52194C', 512);

  root.file('app/src/main/res/drawable-nodpi/ic_launcher.png', builderIconBytes);
  root.file('template/src/main/res/drawable-nodpi/ic_launcher.png', templateIconBytes);

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'Web2APK-Android-Project.zip';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);

  return blob.size;
}
