import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { APP_MODULE_FILES } from '../src/androidProject/appModule.ts';
import { ROOT_AND_TEMPLATE_FILES } from '../src/androidProject/rootAndTemplate.ts';

const projectRoot = resolve(process.cwd(), 'generated-android');
const files = [...ROOT_AND_TEMPLATE_FILES, ...APP_MODULE_FILES];

const launcherIcon = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="48dp"
    android:height="48dp"
    android:viewportWidth="512"
    android:viewportHeight="512">
    <path
        android:fillColor="#0F766E"
        android:pathData="M112,0h288a112,112 0,0 1,112 112v288a112,112 0,0 1,-112 112H112A112,112 0,0 1,0 400V112A112,112 0,0 1,112 0z" />
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M112,135h54l33,170 42,-119h30l42,119 33,-170h54l-55,251h-48l-41,-117 -41,117h-48z" />
</vector>
`;

for (const file of files) {
  const destination = resolve(projectRoot, file.path);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, file.content);
}

for (const module of ['app', 'template']) {
  const destination = resolve(
    projectRoot,
    `${module}/src/main/res/drawable/ic_launcher.xml`
  );
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, launcherIcon);
}
