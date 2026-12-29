export type ProjectModule = 'root' | 'template' | 'app';

export interface AndroidProjectFile {
  path: string;
  module: ProjectModule;
  language: 'kotlin' | 'xml' | 'json' | 'gradle' | 'properties' | 'markdown' | 'proguard' | 'gitignore' | 'toml';
  summary: string;
  content: string;
}

export interface GeneratedAppEntry {
  id: string;
  appName: string;
  packageName: string;
  url: string;
  iconDataUrl: string;
  createdAt: string;
  sizeLabel: string;
  signingSchemes: string;
  replacedAuthorities: string[];
  allowHttp: boolean;
  enableZoom: boolean;
}
