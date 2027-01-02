import React from 'react';
import { Download } from 'lucide-react';

interface ArchitectureViewProps {
  onDownloadZip: () => void;
  isExporting: boolean;
}

const BUILD_SPECS = [
  ['Android Gradle Plugin', '8.7.3'],
  ['Kotlin & Compose Plugin', '2.0.21'],
  ['Gradle Wrapper', '8.11.1'],
  ['JDK', '17'],
  ['compileSdk / targetSdk', '35'],
  ['minSdk', '24 (Android 7.0)'],
  ['تعديل المانيفست الثنائي', 'io.github.reandroid:ARSCLib:1.4.0'],
  ['توقيع APK (v1 و v2)', 'com.android.tools.build:apksig:8.7.3'],
  ['شهادة X.509 محلية', 'BouncyCastle (bcpkix-jdk18on:1.79)'],
  ['التوقيع الافتراضي للمشروع', 'debug (دون keystore أو .env أو مفاتيح API)'],
];

const PIPELINE_STEPS = [
  {
    number: '01',
    title: 'بناء ونسخ القالب تلقائيًا عبر Gradle',
    body: 'مهمة copyTemplateApk في app/build.gradle.kts تشغّل :template:assembleDebug تلقائيًا وتنسخ template-debug.apk إلى app/src/main/assets/template.apk قبل دمج الأصول وبناء التطبيق.',
  },
  {
    number: '02',
    title: 'تعديل المانيفست الثنائي داخل الهاتف بـ ARSCLib',
    body: 'يقرأ ApkBuilderEngine نسخة مؤقتة من template.apk، ويغيّر اسم الحزمة واسم التطبيق الظاهر (android:label)، ثم يحدّث جميع android:authorities لكل عنصر <provider> وأذونات AndroidX المرتبطة باسم الحزمة القديم لتجنب تعارض التثبيت.',
  },
  {
    number: '03',
    title: 'استبدال الإعدادات والأيقونة PNG',
    body: 'يُعاد بناء assets/config.json بالرابط والإعدادات الجديدة، وتُستبدل ملفات الأيقونة PNG داخل الحزمة بأيقونة المستخدم المربعة (512×512 PNG) أو بأيقونة افتراضية مولّدة محليًا.',
  },
  {
    number: '04',
    title: 'التوقيع المحلي بمخططي v1 و v2 عبر apksig',
    body: 'تُحذف ملفات META-INF القديمة، ثم يُوقَّع الملف باستخدام apksig 8.7.3 وKeyConfig.Jca بمفتاح RSA-2048 وشهادة X.509 ذاتية التوقيع تُحفظ في مخزن PKCS12 محلي داخل ملفات التطبيق الخاصة.',
  },
  {
    number: '05',
    title: 'التثبيت والمشاركة والحذف عبر FileProvider',
    body: 'يدعم المدير التثبيت الآمن عبر REQUEST_INSTALL_PACKAGES وFileProvider (مع فتح شاشة السماح بالمصادر غير المعروفة تلقائيًا عند الحاجة)، والمشاركة، والحذف الكامل مع التحقق من وجود الملف.',
  },
];

export const ArchitectureView: React.FC<ArchitectureViewProps> = ({
  onDownloadZip,
  isExporting,
}) => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A]">البنية التقنية ومواصفات البناء</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#475569]">
            يعمل التطبيق بالكامل على الهاتف دون تشغيل Gradle أو ترجمة كود؛ يعتمد فقط على تعديل
            ثنائي لنسخة من <code className="font-mono text-xs">template.apk</code> ثم إعادة
            توقيعها.
          </p>
        </div>
        <button
          type="button"
          onClick={onDownloadZip}
          disabled={isExporting}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#52194C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3D1740] disabled:opacity-60 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          {isExporting ? 'جارٍ تجهيز ZIP...' : 'تحميل المشروع (ZIP)'}
        </button>
      </div>

      {/* Pipeline list */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {PIPELINE_STEPS.map((step) => (
          <div
            key={step.number}
            className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-2.5"
          >
            <div className="font-mono text-xs font-semibold text-[#52194C] tabular-nums">
              {step.number}
            </div>
            <h3 className="text-sm font-bold text-[#0F172A]">{step.title}</h3>
            <p className="text-xs leading-relaxed text-[#475569]">{step.body}</p>
          </div>
        ))}
      </div>

      {/* Build matrix table */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] px-5 py-3.5">
          <h3 className="text-sm font-bold text-[#0F172A]">مصفوفة الإصدارات والاعتماديات</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <tbody className="divide-y divide-[#F1F5F9]">
              {BUILD_SPECS.map(([label, value]) => (
                <tr key={label} className="hover:bg-[#FAFBFD]">
                  <td className="px-5 py-3 text-xs font-medium text-[#334155]">{label}</td>
                  <td
                    dir="ltr"
                    className="px-5 py-3 text-right font-mono text-xs text-[#0F172A] tabular-nums"
                  >
                    {value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Build commands */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-3">
        <h3 className="text-sm font-bold text-[#0F172A]">تشغيل المشروع في Android Studio</h3>
        <ol className="list-decimal list-inside space-y-2 text-xs leading-relaxed text-[#475569]">
          <li>نزّل ملف ZIP وفكّ الضغط عنه، ثم افتح مجلد <code className="font-mono text-[#0F172A]">Web2APK</code> في Android Studio مع تحديد JDK 17.</li>
          <li>انتظر انتهاء مزامنة Gradle 8.11.1 لتحميل مكتبات ARSCLib وapksig وBouncyCastle.</li>
          <li>شغّل أمر البناء التالي من الطرفية أو اضغط زر التشغيل مباشرة:</li>
        </ol>
        <div
          dir="ltr"
          className="overflow-x-auto rounded-xl bg-[#0F172A] px-4 py-3 text-left font-mono text-xs text-[#E2E8F0]"
        >
          ./gradlew :app:assembleDebug
        </div>
        <p className="text-xs leading-relaxed text-[#64748B]">
          عند تنفيذ هذا الأمر يُبنى القالب <code className="font-mono">:template</code> تلقائيًا،
          ويُنسخ الناتج إلى <code className="font-mono">app/src/main/assets/template.apk</code>، ثم
          يُخرج ملف تطبيق Web2APK الجاهز للتثبيت.
        </p>
      </div>
    </div>
  );
};
