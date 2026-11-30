import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLauncherBackgroundXml,
  buildV23StylesXml,
  buildV27StylesXml,
  buildV35StylesXml,
  patchAndroidManifestXml,
  patchStylesXml,
} from './configure-android.mjs';

const SAMPLE_CAPACITOR_STYLES = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme" parent="Theme.AppCompat.Light.DarkActionBar">
        <item name="colorPrimary">@color/colorPrimary</item>
    </style>
    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:background">@null</item>
    </style>
</resources>`;

const SAMPLE_MANIFEST = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application android:label="@string/app_name">
        <activity android:name=".MainActivity" android:theme="@style/AppTheme.NoActionBarLaunch" />
    </application>
    <uses-permission android:name="android.permission.INTERNET" />
</manifest>`;

test('patchStylesXml defines BaseAppTheme.NoActionBar with #101010 status and nav bars', () => {
  const result = patchStylesXml(SAMPLE_CAPACITOR_STYLES);
  assert.match(result, /name="BaseAppTheme\.NoActionBar"/);
  assert.match(result, /<style name="AppTheme\.NoActionBar" parent="BaseAppTheme\.NoActionBar" \/>/);
  assert.match(result, /<item name="android:statusBarColor">#101010<\/item>/);
  assert.match(result, /<item name="android:navigationBarColor">#101010<\/item>/);
});

test('API-level style qualifiers stay properly isolated for AAPT2 compatibility', () => {
  assert.match(buildV23StylesXml(), /windowLightStatusBar">false/);
  assert.match(buildV27StylesXml(), /windowLightNavigationBar">false/);
  assert.match(buildV35StylesXml(), /windowOptOutEdgeToEdgeEnforcement">true/);
  assert.match(buildLauncherBackgroundXml(), /#101010/);
});

test('patchAndroidManifestXml adds audio permissions once and adjustResize', () => {
  const once = patchAndroidManifestXml(SAMPLE_MANIFEST);
  const twice = patchAndroidManifestXml(once);
  assert.equal(once, twice);
  assert.match(once, /android\.permission\.RECORD_AUDIO/);
  assert.match(once, /android\.permission\.MODIFY_AUDIO_SETTINGS/);
  assert.match(once, /android:windowSoftInputMode="adjustResize"/);
  assert.equal((once.match(/android\.permission\.INTERNET/g) ?? []).length, 1);
});
