#!/bin/sh
# prepare.sh android|ios [test] : makes the native project from www/
set -e
P=$1; mkdir -p build-www; cp -r www/. build-www/
[ "$2" = test ] && { cp selftest.js build-www/; perl -0pi -e 's#</body>#<script src="selftest.js"></script></body>#' build-www/index.html; }
sed -i.bak 's#"webDir":"www"#"webDir":"build-www"#' capacitor.config.json
npx cap add $P
if [ $P = android ]; then
  for d in mdpi:48 hdpi:72 xhdpi:96 xxhdpi:144 xxxhdpi:192; do n=${d%%:*}; s=${d##*:}; for f in ic_launcher ic_launcher_round; do convert www/app/icon-1024.png -resize ${s}x$s android/app/src/main/res/mipmap-$n/$f.png; done; done
  # adaptive icon: full-bleed art, so round and squircle launchers fill their shape
  R=android/app/src/main/res; rm -rf $R/mipmap-anydpi-v26 $R/mipmap-*/ic_launcher_foreground.png; mkdir -p $R/mipmap-anydpi-v26 $R/drawable-nodpi
  cp www/app/icon-android-432.png $R/drawable-nodpi/icon_art.png
  for f in ic_launcher ic_launcher_round; do printf '%s\n' '<?xml version="1.0" encoding="utf-8"?>' '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@android:color/black"/><foreground android:drawable="@drawable/icon_art"/></adaptive-icon>' > $R/mipmap-anydpi-v26/$f.xml; done
  M=android/app/src/main/AndroidManifest.xml
  grep -q ACCESS_FINE_LOCATION $M || perl -0pi -e 's#</manifest>#    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />\n    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />\n</manifest>#' $M
  mkdir -p ~/.android; cp debug.keystore ~/.android/debug.keystore
else
  I=ios/App/App/Info.plist; B=/usr/libexec/PlistBuddy
  $B -c "Add :NSLocationWhenInUseUsageDescription string 'Your location is used to guide you along your route.'" $I
  $B -c "Add :NSLocationAlwaysAndWhenInUseUsageDescription string 'Your location is used to keep guiding you while the phone is locked.'" $I
  $B -c "Add :NSMicrophoneUsageDescription string 'The microphone is used when you speak to the helper.'" $I
  $B -c "Add :NSSpeechRecognitionUsageDescription string 'Your speech is turned into text so the helper can answer you.'" $I
  $B -c "Add :UIBackgroundModes array" -c "Add :UIBackgroundModes:0 string location" -c "Add :UIBackgroundModes:1 string audio" $I
  cp www/app/icon-1024.png ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png
fi
