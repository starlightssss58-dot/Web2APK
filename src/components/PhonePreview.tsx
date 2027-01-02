import React, { useState } from 'react';
import {
  ArrowRight,
  Download,
  ExternalLink,
  Image as ImageIcon,
  RefreshCw,
  Share2,
  Trash2,
  Upload,
  WifiOff,
} from 'lucide-react';
import { GeneratedAppEntry } from '../androidProject/types';

export type PhoneMode = 'compose' | 'webview' | 'manager';

interface PhonePreviewProps {
  mode: PhoneMode;
  onModeChange: (mode: PhoneMode) => void;
  url: string;
  appName: string;
  packageName: string;
  iconDataUrl: string;
  allowHttp: boolean;
  enableZoom: boolean;
  urlError: string | null;
  appNameError: string | null;
  packageError: string | null;
  apps: GeneratedAppEntry[];
  onDeleteApp: (id: string) => void;
  onInspectConfig: (app: GeneratedAppEntry) => void;
}

export const PhonePreview: React.FC<PhonePreviewProps> = ({
  mode,
  onModeChange,
  url,
  appName,
  packageName,
  iconDataUrl,
  allowHttp,
  enableZoom,
  urlError,
  appNameError,
  packageError,
  apps,
  onDeleteApp,
  onInspectConfig,
}) => {
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [simulateSplash, setSimulateSplash] = useState(false);

  const displayUrl = url.trim() || 'https://example.com';
  const displayName = appName.trim() || 'تطبيقي';
  const displayPackage = packageName.trim() || 'com.myapps.website';

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Interactive mode switcher */}
      <div
        role="tablist"
        aria-label="وضع معاينة الهاتف"
        className="inline-flex items-center gap-1 rounded-lg bg-[#E9ECF1] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'compose'}
          onClick={() => onModeChange('compose')}
          className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            mode === 'compose'
              ? 'bg-white text-[#0F172A] shadow-sm'
              : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          شاشة الإنشاء
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'webview'}
          onClick={() => onModeChange('webview')}
          className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            mode === 'webview'
              ? 'bg-white text-[#0F172A] shadow-sm'
              : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          معاينة WebView
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'manager'}
          onClick={() => onModeChange('manager')}
          className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            mode === 'manager'
              ? 'bg-white text-[#0F172A] shadow-sm'
              : 'text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          المدير ({apps.length})
        </button>
      </div>

      {/* Android device frame */}
      <div className="w-full max-w-[340px] rounded-[36px] bg-[#0F172A] p-[10px] shadow-[0_24px_60px_-20px_rgba(15,23,42,0.35)]">
        <div
          dir="rtl"
          className="relative flex h-[610px] flex-col overflow-hidden rounded-[26px] bg-[#F6F7F9]"
        >
          {/* Status bar */}
          <div
            className={`flex h-8 shrink-0 items-center justify-between px-5 text-[11px] font-medium text-white tabular-nums ${
              mode === 'webview' ? (simulateSplash ? 'bg-black' : 'bg-[#121212]') : 'bg-[#52194C]'
            }`}
          >
            <span>09:41</span>
            <div className="h-3.5 w-16 rounded-full bg-black/50" />
            <span>5G · 92%</span>
          </div>

          {mode === 'compose' && (
            <>
              <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#E2E8F0] bg-white px-4">
                <span className="text-sm font-bold text-[#0F172A]">Web2APK</span>
                <span className="text-[11px] text-[#64748B] font-mono">RTL · M3</span>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-3.5 text-right">
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5 space-y-3">
                  <div className="flex items-center gap-3">
                    {iconDataUrl ? (
                      <img
                        src={iconDataUrl}
                        alt="معاينة أيقونة التطبيق"
                        className="h-12 w-12 shrink-0 rounded-xl border border-[#E2E8F0] object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] text-[#64748B]">
                        <ImageIcon className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#0F172A]">
                        أيقونة التطبيق (PNG)
                      </div>
                      <div className="truncate text-[11px] text-[#64748B]">
                        res/drawable-nodpi/ic_launcher.png
                      </div>
                    </div>
                  </div>

                  <div className="h-px bg-[#E2E8F0]" />

                  <div>
                    <div className="mb-1 text-[11px] font-medium text-[#475569]">رابط الموقع</div>
                    <div
                      dir="ltr"
                      className={`truncate rounded-lg border px-2.5 py-2 text-left font-mono text-[11px] ${
                        urlError
                          ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                          : 'border-[#CBD5E1] bg-white text-[#0F172A]'
                      }`}
                    >
                      {displayUrl}
                    </div>
                    {urlError && (
                      <div className="mt-1 text-[10px] text-[#B91C1C]">{urlError}</div>
                    )}
                  </div>

                  <div>
                    <div className="mb-1 text-[11px] font-medium text-[#475569]">اسم التطبيق</div>
                    <div
                      className={`truncate rounded-lg border px-2.5 py-2 text-xs ${
                        appNameError
                          ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                          : 'border-[#CBD5E1] bg-white text-[#0F172A]'
                      }`}
                    >
                      {displayName}
                    </div>
                    {appNameError && (
                      <div className="mt-1 text-[10px] text-[#B91C1C]">{appNameError}</div>
                    )}
                  </div>

                  <div>
                    <div className="mb-1 text-[11px] font-medium text-[#475569]">اسم الحزمة</div>
                    <div
                      dir="ltr"
                      className={`truncate rounded-lg border px-2.5 py-2 text-left font-mono text-[11px] ${
                        packageError
                          ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                          : 'border-[#CBD5E1] bg-white text-[#0F172A]'
                      }`}
                    >
                      {displayPackage}
                    </div>
                    {packageError && (
                      <div className="mt-1 text-[10px] text-[#B91C1C]">{packageError}</div>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5 text-[11px] text-[#334155] space-y-2">
                  <div className="flex items-center justify-between">
                    <span>دعم روابط http المحلية</span>
                    <span className="font-medium text-[#52194C]">
                      {allowHttp ? 'مفعّل' : 'معطّل'}
                    </span>
                  </div>
                  <div className="h-px bg-[#F1F5F9]" />
                  <div className="flex items-center justify-between">
                    <span>التكبير باللمس</span>
                    <span className="font-medium text-[#52194C]">
                      {enableZoom ? 'مفعّل' : 'معطّل'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onModeChange('webview')}
                  className="w-full rounded-xl bg-[#52194C] py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#3D1740] cursor-pointer"
                >
                  إنشاء وتوقيع ملف APK
                </button>
              </div>
            </>
          )}

          {mode === 'webview' && (
            <>
              <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/10 bg-[#121212] px-3">
                <div className="flex items-center gap-2 min-w-0">
                  {iconDataUrl && (
                    <img
                      src={iconDataUrl}
                      alt={displayName}
                      className="h-7 w-7 shrink-0 rounded-lg object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-[#F1F5F9]">{displayName}</div>
                    <div dir="ltr" className="truncate text-right font-mono text-[10px] text-[#94A3B8]">
                      {displayUrl}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSimulateSplash((prev) => !prev);
                      setSimulateOffline(false);
                    }}
                    className="whitespace-nowrap shrink-0 rounded-md border border-white/15 px-2 py-1 text-[10px] font-medium text-[#E2E8F0] hover:bg-white/10 cursor-pointer"
                  >
                    {simulateSplash ? 'إخفاء الفتح' : 'شاشة الفتح'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSimulateOffline((prev) => !prev);
                      setSimulateSplash(false);
                    }}
                    className="whitespace-nowrap shrink-0 rounded-md border border-white/15 px-2 py-1 text-[10px] font-medium text-[#E2E8F0] hover:bg-white/10 cursor-pointer"
                  >
                    {simulateOffline ? 'إعادة الاتصال' : 'انقطاع'}
                  </button>
                </div>
              </div>

              {simulateSplash ? (
                <div className="flex flex-1 flex-col items-center justify-end bg-black px-6 pb-4 text-center">
                  <span className="mb-7 truncate font-sans text-[19px] font-normal tracking-[0.01em] text-[#F5F5F5]">
                    {displayName}
                  </span>
                  <div className="h-1 w-24 rounded-full bg-white/30" />
                </div>
              ) : simulateOffline ? (
                <div className="flex flex-1 flex-col items-center justify-center bg-[#121212] p-6 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-[#E2E8F0]">
                    <WifiOff className="h-6 w-6" />
                  </div>
                  <h4 className="text-sm font-bold text-[#F1F5F9]">لا يوجد اتصال بالإنترنت</h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1]">
                    تحقق من اتصال Wi-Fi أو بيانات الهاتف ثم أعد المحاولة.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSimulateOffline(false)}
                    className="mt-5 rounded-lg bg-[#52194C] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3D1740] cursor-pointer"
                  >
                    إعادة المحاولة
                  </button>
                </div>
              ) : (
                <div className="flex flex-1 flex-col bg-[#121212] p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[11px] text-[#94A3B8]">
                    <span>Dark Theme · WindowInsets</span>
                    <div className="flex items-center gap-2">
                      <ArrowRight className="h-3.5 w-3.5" />
                      <RefreshCw className="h-3.5 w-3.5" />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-1 flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5">
                        {iconDataUrl && (
                          <img
                            src={iconDataUrl}
                            alt={displayName}
                            className="h-10 w-10 rounded-xl object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-[#F1F5F9]">
                            {displayName}
                          </div>
                          <div className="truncate font-mono text-[10px] text-[#94A3B8]">
                            {displayPackage}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs leading-relaxed text-[#CBD5E1]">
                        يعرض القالب الموقع بوضع داكن دائم (<code className="font-mono text-[10px] text-[#D9A7D2]">#121212</code>) مع
                        تطبيق <code className="font-mono text-[10px] text-[#D9A7D2]">WindowInsets</code> لحماية المحتوى أسفل النوتش وشريط الحالة.
                      </p>

                      <div className="divide-y divide-white/10 rounded-xl border border-white/10 text-[11px]">
                        <div className="flex items-center justify-between px-3 py-2">
                          <span className="flex items-center gap-1.5 text-[#E2E8F0]">
                            <Upload className="h-3.5 w-3.5 text-[#C084B8]" />
                            رفع الملفات
                          </span>
                          <span className="text-[#C084B8] font-medium">مدعوم</span>
                        </div>
                        <div className="flex items-center justify-between px-3 py-2">
                          <span className="flex items-center gap-1.5 text-[#E2E8F0]">
                            <Download className="h-3.5 w-3.5 text-[#C084B8]" />
                            التنزيلات (HTTP / Blob)
                          </span>
                          <span className="text-[#C084B8] font-medium">مدعوم</span>
                        </div>
                        <div className="flex items-center justify-between px-3 py-2">
                          <span className="flex items-center gap-1.5 text-[#E2E8F0]">
                            <ExternalLink className="h-3.5 w-3.5 text-[#C084B8]" />
                            التعتيم الخوارزمي للويب
                          </span>
                          <span className="font-medium text-[#C084B8]">مفعّل</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 rounded-xl bg-white/5 p-3 text-[10px] font-mono text-[#E2E8F0]" dir="ltr">
                      <div className="font-sans text-[10px] font-semibold text-[#94A3B8] text-right mb-1">
                        FileProvider Authority بعد التعديل
                      </div>
                      <div className="truncate">{displayPackage}.fileprovider</div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {mode === 'manager' && (
            <>
              <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#E2E8F0] bg-white px-4">
                <span className="text-sm font-bold text-[#0F172A]">التطبيقات المُنشأة</span>
                <span className="text-[11px] text-[#64748B] tabular-nums">{apps.length} تطبيق</span>
              </div>

              <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
                {apps.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center p-4 text-center">
                    <div className="text-xs font-semibold text-[#0F172A]">
                      لا توجد تطبيقات بعد
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#64748B]">
                      اضغط «إضافة للمدير» من النموذج لمعاينة التطبيقات وتعديلاتها.
                    </p>
                  </div>
                ) : (
                  apps.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-xl border border-[#E2E8F0] bg-white p-3 space-y-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={entry.iconDataUrl}
                          alt={entry.appName}
                          className="h-10 w-10 shrink-0 rounded-lg border border-[#E2E8F0] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-bold text-[#0F172A]">
                            {entry.appName}
                          </div>
                          <div
                            dir="ltr"
                            className="truncate text-right font-mono text-[10px] text-[#64748B]"
                          >
                            {entry.packageName}
                          </div>
                        </div>
                      </div>
                      <div className="text-[10px] text-[#64748B] tabular-nums">
                        {entry.sizeLabel} · {entry.signingSchemes} · {entry.createdAt}
                      </div>
                      <div className="flex items-center gap-1.5 border-t border-[#F1F5F9] pt-2">
                        <button
                          type="button"
                          onClick={() => onInspectConfig(entry)}
                          className="flex-1 rounded-md bg-[#52194C] py-1.5 text-[10px] font-semibold text-white hover:bg-[#3D1740] cursor-pointer"
                        >
                          معاينة التعديل
                        </button>
                        <button
                          type="button"
                          onClick={() => onInspectConfig(entry)}
                          title="مشاركة الإعدادات"
                          className="rounded-md border border-[#CBD5E1] p-1.5 text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteApp(entry.id)}
                          title="حذف"
                          className="rounded-md border border-[#FECACA] p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {/* Bottom Navigation Bar matching Compose */}
          <div className="flex h-14 shrink-0 items-center justify-around border-t border-[#E2E8F0] bg-white px-4 text-[10px] font-medium">
            <button
              type="button"
              onClick={() => onModeChange('compose')}
              className={`px-3 py-1.5 rounded-md cursor-pointer ${
                mode === 'compose' ? 'text-[#52194C] font-bold' : 'text-[#64748B]'
              }`}
            >
              إنشاء تطبيق
            </button>
            <button
              type="button"
              onClick={() => onModeChange('manager')}
              className={`px-3 py-1.5 rounded-md cursor-pointer ${
                mode === 'manager' ? 'text-[#52194C] font-bold' : 'text-[#64748B]'
              }`}
            >
              المدير ({apps.length})
            </button>
          </div>
        </div>
      </div>

      <p className="max-w-[340px] text-center text-xs leading-relaxed text-[#64748B]">
        معاينة تفاعلية لسلوك واجهة Kotlin + Jetpack Compose؛ توليد APK الفعلي يتم داخل الهاتف عبر
        المشروع الأندرويد القابل للتنزيل كملف ZIP.
      </p>
    </div>
  );
};
