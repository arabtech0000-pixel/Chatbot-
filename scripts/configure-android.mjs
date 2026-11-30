import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DARK_BG = '#101010';

const MIPMAP_ICON_TARGETS = [
  { folder: 'mipmap-mdpi', source: 'pwa-192x192.png' },
  { folder: 'mipmap-hdpi', source: 'pwa-192x192.png' },
  { folder: 'mipmap-xhdpi', source: 'pwa-192x192.png' },
  { folder: 'mipmap-xxhdpi', source: 'pwa-512x512.png' },
  { folder: 'mipmap-xxxhdpi', source: 'pwa-512x512.png' },
];

export function buildLauncherBackgroundXml() {
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${DARK_BG}</color>
</resources>
`;
}

export function patchStylesXml(xml) {
  let updated = xml;

  const baseStyleBlock = `    <style name="BaseAppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:background">${DARK_BG}</item>
        <item name="android:windowBackground">${DARK_BG}</item>
        <item name="android:statusBarColor">${DARK_BG}</item>
        <item name="android:navigationBarColor">${DARK_BG}</item>
        <item name="android:windowDrawsSystemBarBackgrounds">true</item>
    </style>

    <style name="AppTheme.NoActionBar" parent="BaseAppTheme.NoActionBar" />`;

  const noActionBarRegex = /<style\s+name="AppTheme\.NoActionBar"[^>]*>[\s\S]*?<\/style>/;
  const selfClosingNoActionBarRegex = /<style\s+name="AppTheme\.NoActionBar"[^>]*\/>/;

  if (noActionBarRegex.test(updated)) {
    updated = updated.replace(noActionBarRegex, baseStyleBlock.trimStart());
  } else if (selfClosingNoActionBarRegex.test(updated)) {
    updated = updated.replace(selfClosingNoActionBarRegex, baseStyleBlock.trimStart());
  } else {
    updated = updated.replace('</resources>', `${baseStyleBlock}\n</resources>`);
  }

  return updated;
}

export function buildV23StylesXml() {
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme.NoActionBar" parent="BaseAppTheme.NoActionBar">
        <item name="android:windowLightStatusBar">false</item>
    </style>
</resources>
`;
}

export function buildV27StylesXml() {
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme.NoActionBar" parent="BaseAppTheme.NoActionBar">
        <item name="android:windowLightStatusBar">false</item>
        <item name="android:windowLightNavigationBar">false</item>
    </style>
</resources>
`;
}

export function buildV35StylesXml() {
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme.NoActionBar" parent="BaseAppTheme.NoActionBar">
        <item name="android:windowLightStatusBar">false</item>
        <item name="android:windowLightNavigationBar">false</item>
        <item name="android:windowOptOutEdgeToEdgeEnforcement">true</item>
    </style>
</resources>
`;
}

export function patchAndroidManifestXml(xml) {
  let updated = xml;

  const requiredPermissions = [
    'android.permission.INTERNET',
    'android.permission.RECORD_AUDIO',
    'android.permission.MODIFY_AUDIO_SETTINGS',
  ];

  for (const permission of requiredPermissions) {
    if (!updated.includes(permission)) {
      updated = updated.replace(
        '</manifest>',
        `    <uses-permission android:name="${permission}" />\n</manifest>`
      );
    }
  }

  if (!updated.includes('android:windowSoftInputMode=')) {
    updated = updated.replace(
      /<activity\b/,
      '<activity\n            android:windowSoftInputMode="adjustResize"'
    );
  }

  return updated;
}

export function configureAndroidProject(rootDir = process.cwd()) {
  const androidMainDir = path.join(rootDir, 'android', 'app', 'src', 'main');
  const resDir = path.join(androidMainDir, 'res');

  if (!fs.existsSync(androidMainDir)) {
    throw new Error(`Android project directory not found at ${androidMainDir}`);
  }

  // 1. Copy Kimi AI PWA PNG icons into Android mipmap directories
  for (const target of MIPMAP_ICON_TARGETS) {
    const srcIcon = path.join(rootDir, 'public', target.source);
    const destFolder = path.join(resDir, target.folder);
    if (fs.existsSync(srcIcon)) {
      fs.mkdirSync(destFolder, { recursive: true });
      fs.copyFileSync(srcIcon, path.join(destFolder, 'ic_launcher.png'));
      fs.copyFileSync(srcIcon, path.join(destFolder, 'ic_launcher_round.png'));
      fs.copyFileSync(srcIcon, path.join(destFolder, 'ic_launcher_foreground.png'));
    }
  }

  // 2. Ensure adaptive icon background matches Kimi dark #101010
  const valuesDir = path.join(resDir, 'values');
  fs.mkdirSync(valuesDir, { recursive: true });
  fs.writeFileSync(
    path.join(valuesDir, 'ic_launcher_background.xml'),
    buildLauncherBackgroundXml(),
    'utf8'
  );

  // 3. Patch styles.xml + API-specific qualifiers so Android status bar and bottom navigation bar never overlap the app
  const stylesPath = path.join(valuesDir, 'styles.xml');
  if (fs.existsSync(stylesPath)) {
    const currentStyles = fs.readFileSync(stylesPath, 'utf8');
    fs.writeFileSync(stylesPath, patchStylesXml(currentStyles), 'utf8');
  }

  const valuesV23Dir = path.join(resDir, 'values-v23');
  fs.mkdirSync(valuesV23Dir, { recursive: true });
  fs.writeFileSync(path.join(valuesV23Dir, 'styles.xml'), buildV23StylesXml(), 'utf8');

  const valuesV27Dir = path.join(resDir, 'values-v27');
  fs.mkdirSync(valuesV27Dir, { recursive: true });
  fs.writeFileSync(path.join(valuesV27Dir, 'styles.xml'), buildV27StylesXml(), 'utf8');

  const valuesV35Dir = path.join(resDir, 'values-v35');
  fs.mkdirSync(valuesV35Dir, { recursive: true });
  fs.writeFileSync(path.join(valuesV35Dir, 'styles.xml'), buildV35StylesXml(), 'utf8');

  // 4. Patch AndroidManifest.xml for audio permissions & keyboard resize behavior
  const manifestPath = path.join(androidMainDir, 'AndroidManifest.xml');
  if (fs.existsSync(manifestPath)) {
    const currentManifest = fs.readFileSync(manifestPath, 'utf8');
    fs.writeFileSync(manifestPath, patchAndroidManifestXml(currentManifest), 'utf8');
  }

  console.log('Configured Android system bars (#101010), edge-to-edge opt-out (API 35+), icons, and manifest.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  configureAndroidProject();
}
