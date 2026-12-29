const PACKAGE_SEGMENT_REGEX = /^[a-zA-Z][a-zA-Z0-9_]*$/;

const JAVA_KEYWORDS = new Set([
  'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class',
  'const', 'continue', 'default', 'do', 'double', 'else', 'enum', 'extends', 'final',
  'finally', 'float', 'for', 'goto', 'if', 'implements', 'import', 'instanceof', 'int',
  'interface', 'long', 'native', 'new', 'package', 'private', 'protected', 'public',
  'return', 'short', 'static', 'strictfp', 'super', 'switch', 'synchronized', 'this',
  'throw', 'throws', 'transient', 'try', 'void', 'volatile', 'while', 'true', 'false', 'null',
]);

export function validatePackageName(raw: string): string | null {
  const pkg = raw.trim();
  if (!pkg) return 'يرجى إدخال اسم الحزمة.';
  if (pkg.includes(' ')) return 'اسم الحزمة يجب ألا يحتوي على مسافات.';
  if (pkg.startsWith('.') || pkg.endsWith('.') || pkg.includes('..')) {
    return 'تحقق من موضع النقاط في اسم الحزمة.';
  }
  const segments = pkg.split('.');
  if (segments.length < 2) {
    return 'يجب أن يتكوّن اسم الحزمة من مقطعين على الأقل مثل com.example.app';
  }
  for (const segment of segments) {
    if (!PACKAGE_SEGMENT_REGEX.test(segment)) {
      return `المقطع '${segment}' غير صالح؛ يجب أن يبدأ بحرف إنجليزي ويحتوي على أحرف أو أرقام أو شرطة سفلية فقط.`;
    }
    if (JAVA_KEYWORDS.has(segment.toLowerCase())) {
      return `لا يمكن استخدام الكلمة المحجوزة '${segment}' داخل اسم الحزمة.`;
    }
  }
  if (pkg.length > 150) {
    return 'اسم الحزمة طويل جدًا (الحد الأقصى 150 حرفًا).';
  }
  if (pkg === 'com.web2apk.builder') {
    return 'لا يمكن استخدام نفس اسم حزمة تطبيق Web2APK نفسه.';
  }
  return null;
}

export function validateAppName(raw: string): string | null {
  const name = raw.trim();
  if (!name) return 'يرجى إدخال اسم التطبيق.';
  if (name.length < 2) return 'اسم التطبيق قصير جدًا (حرفان على الأقل).';
  if (name.length > 48) return 'اسم التطبيق طويل جدًا (الحد الأقصى 48 حرفًا).';
  return null;
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function validateUrl(raw: string, allowHttp: boolean): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return 'يرجى إدخال رابط الموقع.';
  const normalized = normalizeUrl(trimmed);
  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return 'صيغة الرابط غير صالحة.';
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return 'يجب أن يبدأ الرابط بـ http:// أو https://';
  }
  if (parsed.protocol === 'http:' && !allowHttp) {
    return 'روابط http:// معطّلة؛ فعّل خيار دعم HTTP أو استخدم https://';
  }
  if (!parsed.hostname) {
    return 'الرابط لا يحتوي على نطاق أو عنوان IP صالح.';
  }
  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
