import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FolderOpen, Search } from 'lucide-react';
import { ALL_ANDROID_PROJECT_FILES } from '../androidProject';
import { AndroidProjectFile, ProjectModule } from '../androidProject/types';

interface ProjectExplorerProps {
  onDownloadZip: () => void;
  isExporting: boolean;
}

const MODULE_LABELS: Record<ProjectModule, string> = {
  root: 'ملفات الجذر وGradle',
  template: 'وحدة القالب (:template)',
  app: 'تطبيق البناء (:app)',
};

export const ProjectExplorer: React.FC<ProjectExplorerProps> = ({
  onDownloadZip,
  isExporting,
}) => {
  const [selectedPath, setSelectedPath] = useState<string>(
    'app/src/main/java/com/web2apk/builder/engine/ApkBuilderEngine.kt'
  );
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState<'all' | ProjectModule>('all');
  const [copied, setCopied] = useState(false);

  const filteredFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_ANDROID_PROJECT_FILES.filter((file) => {
      if (moduleFilter !== 'all' && file.module !== moduleFilter) return false;
      if (!q) return true;
      return (
        file.path.toLowerCase().includes(q) ||
        file.summary.toLowerCase().includes(q) ||
        file.content.toLowerCase().includes(q)
      );
    });
  }, [search, moduleFilter]);

  const activeFile: AndroidProjectFile = useMemo(() => {
    return (
      filteredFiles.find((f) => f.path === selectedPath) ||
      ALL_ANDROID_PROJECT_FILES.find((f) => f.path === selectedPath) ||
      filteredFiles[0] ||
      ALL_ANDROID_PROJECT_FILES[0]
    );
  }, [filteredFiles, selectedPath]);

  const grouped = useMemo(() => {
    const groups: Record<ProjectModule, AndroidProjectFile[]> = {
      root: [],
      template: [],
      app: [],
    };
    for (const file of filteredFiles) {
      groups[file.module].push(file);
    }
    return groups;
  }, [filteredFiles]);

  const lines = useMemo(() => activeFile.content.split('\n'), [activeFile]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored safely
    }
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.path.split('/').pop() || 'file.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A]">ملفات المشروع الكامل</h2>
          <p className="mt-1 text-sm text-[#475569]">
            {ALL_ANDROID_PROJECT_FILES.length} ملفًا نصيًا مكتملًا دون TODO إضافةً إلى أيقونات PNG
            ثنائية حقيقية تُولّد داخل ملف ZIP.
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={isExporting}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#115E59] disabled:opacity-60 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          {isExporting ? 'جارٍ تجهيز ZIP...' : 'تحميل كل الملفات (ZIP)'}
        </button>
      </div>

      {/* Main split IDE frame */}
      <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white lg:grid-cols-12">
        {/* File Tree */}
        <aside className="flex flex-col border-b border-[#E2E8F0] bg-[#FAFBFD] lg:col-span-4 lg:border-b-0 lg:border-l">
          <div className="space-y-3 border-b border-[#E2E8F0] p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث في المسار أو الكود..."
                className="w-full rounded-lg border border-[#CBD5E1] bg-white py-2 pr-9 pl-3 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-[#E9ECF1] p-1">
              {(
                [
                  ['all', 'الكل'],
                  ['root', 'Gradle'],
                  ['template', 'template'],
                  ['app', 'app'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setModuleFilter(key)}
                  className={`flex-1 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    moduleFilter === key
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[420px] flex-1 overflow-y-auto p-2 lg:max-h-[640px]">
            {filteredFiles.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#64748B]">
                لا توجد ملفات مطابقة للبحث الحالي.
              </div>
            ) : (
              (['root', 'template', 'app'] as ProjectModule[]).map((mod) => {
                const modFiles = grouped[mod];
                if (modFiles.length === 0) return null;
                return (
                  <div key={mod} className="mb-3 last:mb-0">
                    <div className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-[#475569]">
                      <FolderOpen className="h-3.5 w-3.5 text-[#64748B]" />
                      <span>{MODULE_LABELS[mod]}</span>
                      <span className="mr-auto font-normal text-[#94A3B8] tabular-nums">
                        {modFiles.length}
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      {modFiles.map((file) => {
                        const isActive = activeFile.path === file.path;
                        const fileName = file.path.split('/').pop() || file.path;
                        return (
                          <button
                            key={file.path}
                            type="button"
                            onClick={() => setSelectedPath(file.path)}
                            className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-right transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#0F766E]/10 text-[#0F766E]'
                                : 'text-[#334155] hover:bg-[#F1F5F9]'
                            }`}
                          >
                            <FileCode2
                              className={`h-3.5 w-3.5 shrink-0 ${
                                isActive ? 'text-[#0F766E]' : 'text-[#94A3B8]'
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <div
                                dir="ltr"
                                className="truncate text-right font-mono text-xs font-medium"
                              >
                                {fileName}
                              </div>
                              <div className="truncate text-[10px] text-[#64748B]">
                                {file.path}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Code viewer */}
        <div className="flex min-w-0 flex-col lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-3">
            <div className="min-w-0">
              <div dir="ltr" className="truncate text-right font-mono text-xs font-semibold text-[#0F172A]">
                {activeFile.path}
              </div>
              <p className="mt-0.5 text-xs text-[#475569]">{activeFile.summary}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                    تم النسخ
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    نسخ
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadSingle}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                تنزيل الملف
              </button>
            </div>
          </div>

          <div
            dir="ltr"
            className="max-h-[560px] overflow-auto bg-[#0F172A] p-4 text-left font-mono text-[12px] leading-6 text-[#E2E8F0] lg:max-h-[640px]"
          >
            <table className="w-full border-collapse">
              <tbody>
                {lines.map((line, index) => (
                  <tr key={index} className="hover:bg-white/5">
                    <td className="w-10 select-none pl-1 pr-4 text-right align-top text-[#64748B] tabular-nums">
                      {index + 1}
                    </td>
                    <td className="whitespace-pre align-top">{line || ' '}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
