#!/bin/sh
# Builds ../music-display.apk. Needs: aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 (Ubuntu packages),
# ANDROID_JAR = an Android 9 android.jar to compile against, KEYSTORE and KEYPASS = the signing key.
set -e
cd "$(dirname "$0")"; out=$(mktemp -d)
javac -nowarn --release 8 -classpath "$ANDROID_JAR" -d "$out/classes" $(find src -name '*.java')
aapt package -f -M AndroidManifest.xml -S res -I /usr/lib/android-sdk/platforms/android-23/android.jar -F "$out/raw.apk"
dalvik-exchange --dex --min-sdk-version=22 --output="$out/classes.dex" "$out/classes"
(cd "$out" && aapt add raw.apk classes.dex >/dev/null)
zipalign -f 4 "$out/raw.apk" "$out/aligned.apk"
apksigner sign --ks "$KEYSTORE" --ks-pass "env:KEYPASS" --out ../music-display.apk "$out/aligned.apk"
rm -rf "$out" ../music-display.apk.idsig
