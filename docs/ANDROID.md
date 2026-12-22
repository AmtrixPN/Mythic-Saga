# Android app (APK)

Mythic Saga ships to Android through [Capacitor 8](https://capacitorjs.com): the same web build runs inside a native app.
The Android project lives in `android/` and is committed. Build outputs are not.

## Build an APK
Needs Node 22+, JDK 21 and the Android SDK (platform 36, build-tools 36) with `ANDROID_HOME` set.

```bash
npm ci
npm run android:sync      # web build, launcher icons + splash from the registry, copy into android/
cd android && ./gradlew assembleRelease
# -> android/app/build/outputs/apk/release/app-release.apk
```

`scripts/android-icons.py` makes the launcher icons from `ui.app_icon` and `ui.app_icon_foreground` once ChatGPT delivers them,
and a gold-M placeholder until then. Splash screens use `ui.logo`.

Check the size before handing it over: it must stay under 50 MB. `npm run build` prints how much of that is art.

## Signing (important for updates)
Android only installs an update over an existing install when both APKs are signed with the **same key**.
Signing with a different key forces an uninstall, which deletes the on-device save.

- The release keystore is kept outside git, in the project's shared files (`android/mythic-saga-release.keystore` with its
  `keystore.properties`). Point Gradle at it: `export MYTHIC_KEYSTORE_PROPERTIES=/path/to/keystore.properties`.
- Without that file Gradle builds an unsigned release APK, which phones will not install.
- Bump `versionCode` and `versionName` in `android/app/build.gradle` for every APK you hand out.

## Installing on a phone or tablet
1. Download the `.apk` on the device.
2. Open it. Android asks to allow installs from that app (browser or Files); allow it once.
3. Install. Later APKs install over it and keep progress. Settings → Export save is a backup.

## App behaviour
- Android back button: closes a pop-up, otherwise goes back a screen; on the title or main menu it minimises the app.
- The status bar is hidden for a full-screen game feel.
- Saves stay on the device (localStorage in the app's WebView).
