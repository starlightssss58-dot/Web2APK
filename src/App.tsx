import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  ALL_ANDROID_PROJECT_FILES,
  DEFAULT_APP_ICON_PATH,
  convertImageFileToPngDataUrl,
  downloadAndroidProjectZip,
  generatePngIconDataUrl,
} from './androidProject';
import { GeneratedAppEntry } from './androidProject/types';
import { ArchitectureView } from './components/ArchitectureView';
import { PhoneMode, PhonePreview } from './components/PhonePreview';
import { ProjectExplorer } from './components/ProjectExplorer';
import {
  formatBytes,
  normalizeUrl,
  validateAppName,
  validatePackageName,
  validateUrl,
} from './utils/validators';

type WorkspaceTab = 'builder' | 'files' | 'architecture';

const STORAGE_KEY = 'web2apk_preview_apps_v1';

const ICON_PRESETS = [
  { color: '#52194C', label: 'بنفسجي' },
  { color: '#1E293B', label: 'داكن' },
  { color: '#1D4ED8', label: 'أزرق' },
  { color: '#B45309', label: 'كهرماني' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('builder');
  const [phoneMode, setPhoneMode] = useState<PhoneMode>('compose');

  const [url, setUrl] = useState('https://example.com');
  const [appName, setAppName] = useState('متجري');
  const [packageName, setPackageName] = useState('com.myapps.store');
  const [allowHttp, setAllowHttp] = useState(true);
  const [enableZoom, setEnableZoom] = useState(false);

  const [customIconDataUrl, setCustomIconDataUrl] = useState<string>('');
  const [useDefaultIcon, setUseDefaultIcon] = useState<boolean>(false);
  const [presetColor, setPresetColor] = useState('#52194C');
  const [generatedIconUrl, setGeneratedIconUrl] = useState<string>('');

  const [apps, setApps] = useState<GeneratedAppEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as GeneratedAppEntry[];
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [selectedInspectApp, setSelectedInspectApp] = useState<GeneratedAppEntry | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
    } catch {
      // Ignore storage quota errors
    }
  }, [apps]);

  // Generate crisp preset PNG preview only when user selects a color preset
  useEffect(() => {
    if (customIconDataUrl || useDefaultIcon) return;
    let active = true;
    generatePngIconDataUrl(appName || 'W', presetColor, 256)
      .then((dataUrl) => {
        if (active) setGeneratedIconUrl(dataUrl);
      })
      .catch(() => {
        if (active) setGeneratedIconUrl('');
      });
    return () => {
      active = false;
    };
  }, [appName, presetColor, customIconDataUrl, useDefaultIcon]);

  const activeIconUrl = customIconDataUrl || (useDefaultIcon ? DEFAULT_APP_ICON_PATH : generatedIconUrl);

  const urlError = useMemo(() => validateUrl(url, allowHttp), [url, allowHttp]);
  const appNameError = useMemo(() => validateAppName(appName), [appName]);
  const packageError = useMemo(() => validatePackageName(packageName), [packageName]);

  const configJsonPreview = useMemo(() => {
    return JSON.stringify(
      {
        url: normalizeUrl(url) || 'https://example.com',
        appName: appName.trim() || 'Web2APK App',
        enableZoom,
        allowHttp,
      },
      null,
      2
    );
  }, [url, appName, enableZoom, allowHttp]);

  const effectivePackage = packageError ? 'com.myapps.store' : packageName.trim();

  const manifestRewrites = useMemo(
    () => [
      {
        field: 'manifest package',
        before: 'com.web2apk.template',
        after: effectivePackage,
      },
      {
        field: 'application android:label',
        before: '@string/app_name',
        after: appName.trim() || 'متجري',
      },
      {
        field: 'provider android:authorities',
        before: 'com.web2apk.template.fileprovider',
        after: `${effectivePackage}.fileprovider`,
      },
      {
        field: 'permission (AndroidX)',
        before: 'com.web2apk.template.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION',
        after: `${effectivePackage}.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`,
      },
    ],
    [effectivePackage, appName]
  );

  const handleIconFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const pngDataUrl = await convertImageFileToPngDataUrl(file, 512);
      setCustomIconDataUrl(pngDataUrl);
      setBanner({ type: 'success', text: 'تم تحويل الأيقونة المختارة إلى PNG مربع (512×512).' });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذّر تحويل الصورة المختارة.',
      });
    } finally {
      event.target.value = '';
    }
  };

  const handleAddPreviewApp = (event: React.FormEvent) => {
    event.preventDefault();
    if (urlError || appNameError || packageError) {
      setBanner({
        type: 'error',
        text: 'يرجى تصحيح الحقول المحددة قبل إضافة التطبيق إلى المعاينة.',
      });
      return;
    }

    const now = new Date();
    const formattedDate = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const entry: GeneratedAppEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      appName: appName.trim(),
      packageName: packageName.trim(),
      url: normalizeUrl(url),
      iconDataUrl: activeIconUrl,
      createdAt: formattedDate,
      sizeLabel: '≈ 1.8 MB',
      signingSchemes: 'v1 + v2',
      replacedAuthorities: [`${packageName.trim()}.fileprovider`],
      allowHttp,
      enableZoom,
    };

    setApps((prev) => [entry, ...prev]);
    setSelectedInspectApp(entry);
    setPhoneMode('manager');
    setBanner({
      type: 'success',
      text: `تمت إضافة '${entry.appName}' إلى معاينة المدير. نزّل مشروع ZIP لبناء APK الفعلي وتثبيته على الهاتف.`,
    });
  };

  const handleDeleteApp = (id: string) => {
    setApps((prev) => prev.filter((item) => item.id !== id));
    if (selectedInspectApp?.id === id) {
      setSelectedInspectApp(null);
    }
  };

  const handleInspectConfig = (entry: GeneratedAppEntry) => {
    setUrl(entry.url);
    setAppName(entry.appName);
    setPackageName(entry.packageName);
    setAllowHttp(entry.allowHttp);
    setEnableZoom(entry.enableZoom);
    if (entry.iconDataUrl) {
      setCustomIconDataUrl(entry.iconDataUrl);
    }
    setSelectedInspectApp(entry);
    setPhoneMode('webview');
  };

  const handleDownloadZip = async () => {
    setIsExporting(true);
    setBanner(null);
    try {
      const size = await downloadAndroidProjectZip({
        templateConfig: {
          url: normalizeUrl(url) || 'https://example.com',
          appName: appName.trim() || 'Web2APK Template',
          enableZoom,
          allowHttp,
        },
        templateIconDataUrl: activeIconUrl || undefined,
      });
      setBanner({
        type: 'success',
        text: `تم تنزيل مشروع Web2APK-Android-Project.zip بنجاح (${formatBytes(size)} · ${ALL_ANDROID_PROJECT_FILES.length + 2} ملفًا شاملًا أيقونات PNG).`,
      });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذّر إنشاء ملف ZIP.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F6F7F9] text-[#0F172A]">
      {/* Strict 3-zone top bar */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('builder');
            }}
            className="whitespace-nowrap shrink-0 text-lg font-bold tracking-tight text-[#0F172A]"
          >
            Web2APK
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="flex items-center gap-5 sm:gap-7 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveTab('builder')}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                activeTab === 'builder'
                  ? 'border-b-2 border-[#52194C] text-[#0F172A]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              معاينة التطبيق
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('files')}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                activeTab === 'files'
                  ? 'border-b-2 border-[#52194C] text-[#0F172A]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              ملفات المشروع
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('architecture')}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                activeTab === 'architecture'
                  ? 'border-b-2 border-[#52194C] text-[#0F172A]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              البنية والبناء
            </button>
          </nav>

          {/* Zone 3: Single primary CTA */}
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isExporting}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#52194C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3D1740] disabled:opacity-60 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">
              {isExporting ? 'جارٍ التجهيز...' : 'تحميل المشروع ZIP'}
            </span>
            <span className="sm:hidden">ZIP</span>
          </button>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10">
        {banner && (
          <div
            role={banner.type === 'error' ? 'alert' : 'status'}
            className={`mb-6 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
              banner.type === 'error'
                ? 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
                : 'border-[#E4C3DF] bg-[#FAF2F9] text-[#3D1740]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {banner.type === 'error' ? (
                <AlertCircle className="h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              <span>{banner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="whitespace-nowrap shrink-0 text-xs font-semibold underline-offset-2 hover:underline cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        )}

        {activeTab === 'builder' && (
          <div className="space-y-8">
            {/* Hero intro */}
            <section className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl space-y-2">
                <h1 className="text-2xl font-bold leading-snug text-[#0F172A] sm:text-3xl [text-wrap:balance]">
                  مشروع أندرويد أصلي لتحويل أي موقع إلى APK مستقل على الهاتف
                </h1>
                <p className="text-sm leading-relaxed text-[#475569]">
                  مبني بلغة Kotlin وJetpack Compose وMaterial 3 مع دعم كامل للعربية وRTL. يعدّل
                  نسخة من <code className="font-mono text-xs text-[#0F172A]">template.apk</code>{' '}
                  عبر ARSCLib ويوقّعها بـ apksig (v1 وv2) دون تشغيل Gradle داخل الهاتف.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B] tabular-nums shrink-0">
                <span>AGP 8.7.3</span>
                <span aria-hidden="true">·</span>
                <span>Kotlin 2.0.21</span>
                <span aria-hidden="true">·</span>
                <span>Gradle 8.11.1</span>
                <span aria-hidden="true">·</span>
                <span>SDK 35 / min 24</span>
              </div>
            </section>

            {/* Two-column balanced RTL studio */}
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              {/* Right column: Interactive form & live manifest diff */}
              <div className="space-y-6 lg:col-span-7">
                <form
                  onSubmit={handleAddPreviewApp}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-5"
                >
                  <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-4">
                    <div>
                      <h2 className="text-base font-bold text-[#0F172A]">تجربة إعدادات التطبيق</h2>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        تُطبَّق التغييرات فورًا على معاينة الهاتف وتُضمَّن في{' '}
                        <code className="font-mono">template/assets/config.json</code> عند تحميل
                        المشروع.
                      </p>
                    </div>
                  </div>

                  {/* Icon picker */}
                  <div className="flex flex-wrap items-center gap-4">
                    {activeIconUrl ? (
                      <img
                        src={activeIconUrl}
                        alt="أيقونة التطبيق المختارة"
                        className="h-16 w-16 shrink-0 rounded-2xl border border-[#E2E8F0] object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9] text-[#64748B]">
                        <ImageIcon className="h-6 w-6" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="text-xs font-semibold text-[#0F172A]">
                        أيقونة التطبيق (PNG · 512×512)
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleIconFileChange}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="whitespace-nowrap rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
                        >
                          اختيار صورة
                        </button>
                        {(customIconDataUrl || !useDefaultIcon) && (
                          <button
                            type="button"
                            onClick={() => {
                              setCustomIconDataUrl('');
                              setUseDefaultIcon(true);
                            }}
                            className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            الأيقونة الافتراضية
                          </button>
                        )}
                        <div className="flex items-center gap-1.5 mr-auto">
                          {ICON_PRESETS.map((preset) => (
                            <button
                              key={preset.color}
                              type="button"
                              aria-label={`لون أيقونة ${preset.label}`}
                              onClick={() => {
                                setCustomIconDataUrl('');
                                setUseDefaultIcon(false);
                                setPresetColor(preset.color);
                              }}
                              style={{ backgroundColor: preset.color }}
                              className={`h-6 w-6 rounded-full transition-transform cursor-pointer ${
                                !customIconDataUrl && !useDefaultIcon && presetColor === preset.color
                                  ? 'ring-2 ring-offset-2 ring-[#0F172A] scale-105'
                                  : 'opacity-80 hover:opacity-100'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Form fields */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="site-url" className="mb-1.5 block text-xs font-semibold text-[#334155]">
                        رابط الموقع أو الخادم المحلي
                      </label>
                      <input
                        id="site-url"
                        dir="ltr"
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://example.com أو http://192.168.1.10:8080"
                        className={`w-full rounded-lg border px-3 py-2.5 text-left font-mono text-sm focus:outline-none ${
                          urlError
                            ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                            : 'border-[#CBD5E1] bg-white text-[#0F172A] focus:border-[#52194C]'
                        }`}
                      />
                      {urlError && (
                        <p className="mt-1 text-xs text-[#B91C1C]">{urlError}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="app-name" className="mb-1.5 block text-xs font-semibold text-[#334155]">
                        اسم التطبيق الظاهر
                      </label>
                      <input
                        id="app-name"
                        type="text"
                        value={appName}
                        onChange={(e) => setAppName(e.target.value)}
                        placeholder="مثال: متجري"
                        className={`w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none ${
                          appNameError
                            ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                            : 'border-[#CBD5E1] bg-white text-[#0F172A] focus:border-[#52194C]'
                        }`}
                      />
                      {appNameError && (
                        <p className="mt-1 text-xs text-[#B91C1C]">{appNameError}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="pkg-name" className="mb-1.5 block text-xs font-semibold text-[#334155]">
                        اسم الحزمة (Package Name)
                      </label>
                      <input
                        id="pkg-name"
                        dir="ltr"
                        type="text"
                        value={packageName}
                        onChange={(e) => setPackageName(e.target.value)}
                        placeholder="com.example.myapp"
                        className={`w-full rounded-lg border px-3 py-2.5 text-left font-mono text-sm focus:outline-none ${
                          packageError
                            ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                            : 'border-[#CBD5E1] bg-white text-[#0F172A] focus:border-[#52194C]'
                        }`}
                      />
                      {packageError ? (
                        <p className="mt-1 text-xs text-[#B91C1C]">{packageError}</p>
                      ) : (
                        <p className="mt-1 text-[11px] text-[#64748B]">
                          نفس قواعد التحقق الموجودة في InputValidator.kt.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Toggles */}
                  <div className="divide-y divide-[#F1F5F9] rounded-xl border border-[#E2E8F0]">
                    <label className="flex items-center justify-between gap-4 px-4 py-3 cursor-pointer">
                      <div>
                        <div className="text-xs font-semibold text-[#0F172A]">
                          دعم روابط http المحلية
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          يتيح تشغيل localhost و192.168.x.x و10.0.2.2 داخل WebView.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={allowHttp}
                        onChange={(e) => setAllowHttp(e.target.checked)}
                        className="h-4 w-4 accent-[#52194C]"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-4 px-4 py-3 cursor-pointer">
                      <div>
                        <div className="text-xs font-semibold text-[#0F172A]">
                          تفعيل التكبير باللمس (Zoom)
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          يتحكم في إعداد builtInZoomControls داخل WebViewActivity.
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={enableZoom}
                        onChange={(e) => setEnableZoom(e.target.checked)}
                        className="h-4 w-4 accent-[#52194C]"
                      />
                    </label>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#52194C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3D1740] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      إضافة لمعاينة المدير
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('files')}
                      className="whitespace-nowrap rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      تصفح الكود الكامل ({ALL_ANDROID_PROJECT_FILES.length} ملف)
                    </button>
                  </div>
                </form>

                {/* Live ARSCLib Manifest Patch Table */}
                <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      التعديلات الثنائية التي يطبّقها ARSCLib
                    </h3>
                    <span className="text-[11px] text-[#64748B]">تحديث تلقائي</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-[#FAFBFD] text-[#64748B]">
                        <tr>
                          <th className="px-4 py-2.5 font-medium">العنصر</th>
                          <th className="px-4 py-2.5 font-medium">الأصل في القالب</th>
                          <th className="px-4 py-2.5 font-medium">القيمة الجديدة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1F5F9]">
                        {manifestRewrites.map((row) => (
                          <tr key={row.field}>
                            <td className="px-4 py-2.5 font-medium text-[#334155] whitespace-nowrap">
                              {row.field}
                            </td>
                            <td
                              dir="ltr"
                              className="px-4 py-2.5 text-right font-mono text-[11px] text-[#64748B] max-w-[200px] truncate"
                              title={row.before}
                            >
                              {row.before}
                            </td>
                            <td
                              dir="ltr"
                              className="px-4 py-2.5 text-right font-mono text-[11px] font-medium text-[#52194C] max-w-[220px] truncate"
                              title={row.after}
                            >
                              {row.after}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Live config.json preview */}
                <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3">
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      محتوى assets/config.json الناتج
                    </h3>
                    <span className="font-mono text-[11px] text-[#64748B]">UTF-8 JSON</span>
                  </div>
                  <pre
                    dir="ltr"
                    className="overflow-x-auto bg-[#0F172A] px-5 py-4 text-left font-mono text-xs leading-6 text-[#E2E8F0]"
                  >
                    {configJsonPreview}
                  </pre>
                </div>

                {/* Saved preview entries list on desktop */}
                {apps.length > 0 && (
                  <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
                      <h3 className="text-sm font-bold text-[#0F172A]">
                        عناصر معاينة المدير ({apps.length})
                      </h3>
                      <span className="text-[11px] text-[#64748B]">محفوظة محليًا بالمتصفح</span>
                    </div>
                    <div className="divide-y divide-[#F1F5F9]">
                      {apps.map((entry) => (
                        <div
                          key={entry.id}
                          className="flex items-center justify-between gap-3 px-5 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <img
                              src={entry.iconDataUrl}
                              alt={entry.appName}
                              className="h-9 w-9 shrink-0 rounded-lg border border-[#E2E8F0] object-cover"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-[#0F172A]">
                                {entry.appName}
                              </div>
                              <div className="truncate font-mono text-[11px] text-[#64748B]">
                                {entry.packageName} · {entry.signingSchemes}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleInspectConfig(entry)}
                              className="rounded-md border border-[#CBD5E1] px-2.5 py-1 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                            >
                              تحميل للمعاينة
                            </button>
                            <button
                              type="button"
                              aria-label={`حذف ${entry.appName}`}
                              onClick={() => handleDeleteApp(entry.id)}
                              className="rounded-md border border-[#FECACA] p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Left column: Sticky interactive Android phone preview */}
              <div className="lg:sticky lg:top-24 lg:col-span-5">
                <PhonePreview
                  mode={phoneMode}
                  onModeChange={setPhoneMode}
                  url={url}
                  appName={appName}
                  packageName={packageName}
                  iconDataUrl={activeIconUrl}
                  allowHttp={allowHttp}
                  enableZoom={enableZoom}
                  urlError={urlError}
                  appNameError={appNameError}
                  packageError={packageError}
                  apps={apps}
                  onDeleteApp={handleDeleteApp}
                  onInspectConfig={handleInspectConfig}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'files' && (
          <ProjectExplorer onDownloadZip={handleDownloadZip} isExporting={isExporting} />
        )}

        {activeTab === 'architecture' && (
          <ArchitectureView onDownloadZip={handleDownloadZip} isExporting={isExporting} />
        )}
      </main>

      <footer className="mt-12 border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-[#64748B] sm:flex-row sm:px-6">
          <span>Web2APK — مشروع أندرويد أصلي بـ Kotlin وJetpack Compose وMaterial 3</span>
          <span>توقيع debug افتراضي · دون keystore مخصص أو مفاتيح API</span>
        </div>
      </footer>
    </div>
  );
}
