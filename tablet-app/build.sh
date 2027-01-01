#!/bin/sh
# Builds ../music-display.apk. Needs: aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 (Ubuntu packages),
# APPREMOTE_JAR = classes.jar of the app-remote .aar in github.com/spotify/android-sdk (Apache 2.0), without its mappers/jackson folder,
# and with its lambdas converted by Retrolambda 2.5.7: dalvik-exchange does not convert them, and Android then crashes,
# GSON_JAR = gson 2.8.9 (Apache 2.0), ANDROID_JAR = an Android 9 android.jar to compile against, KEYSTORE and KEYPASS = the signing key.
set -e
cd "$(dirname "$0")"; out=$(mktemp -d)
javac -nowarn --release 8 -classpath "$ANDROID_JAR:$APPREMOTE_JAR:$GSON_JAR" -d "$out/classes" $(find src -name '*.java')
aapt package -f -M AndroidManifest.xml -S res -I /usr/lib/android-sdk/platforms/android-23/android.jar -F "$out/raw.apk"
dalvik-exchange --dex --min-sdk-version=24 --output="$out/classes.dex" "$out/classes" "$APPREMOTE_JAR" "$GSON_JAR"
if grep -q LambdaMetafactory "$out/classes.dex"; then echo "Unconverted lambdas: this would crash on Android" >&2; exit 1; fi
(cd "$out" && aapt add raw.apk classes.dex >/dev/null)
zipalign -f 4 "$out/raw.apk" "$out/aligned.apk"
apksigner sign --ks "$KEYSTORE" --ks-pass "env:KEYPASS" --out ../music-display.apk "$out/aligned.apk"
rm -rf "$out" ../music-display.apk.idsig
