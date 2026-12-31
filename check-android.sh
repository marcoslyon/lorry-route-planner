mkdir -p shots; A=app.lorryroutes.test
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
for p in ACCESS_FINE_LOCATION ACCESS_COARSE_LOCATION POST_NOTIFICATIONS; do adb shell pm grant $A android.permission.$p; done
adb emu geo fix -2.754 52.7077; adb logcat -c; adb shell monkey -p $A -c android.intent.category.LAUNCHER 1; sleep 3; adb exec-out screencap -p > shots/0-open.png
adb logcat > shots/log.txt & L=$!
W() { n=0; until grep -qE "SELFTEST ($1|FAILED|done)" shots/log.txt; do sleep 1; adb emu geo fix -2.754 52.7077 >/dev/null; n=$((n+1)); [ $n -gt 170 ] && return 1; done; }
W "screen home"; adb exec-out screencap -p > shots/1-home.png; W "screen routes"; adb exec-out screencap -p > shots/2-routes.png
W 'drive ."i":0'; (i=0; while [ $i -lt 100 ]; do adb emu geo fix $(awk "BEGIN{print -2.754-$i*0.00004}") $(awk "BEGIN{print 52.7077+$i*0.0001}") >/dev/null; i=$((i+1)); sleep 1; done) &
W "screen drive"; adb exec-out screencap -p > shots/3-drive.png; W "background now"; adb shell input keyevent HOME; sleep 5; adb exec-out screencap -p > shots/4-background.png; W done; adb shell input swipe 540 1900 540 400; sleep 3; adb exec-out screencap -p > shots/5-icons.png
kill $L; grep -o "SELFTEST.*" shots/log.txt > shots/selftest.txt; cat shots/selftest.txt; grep -E "AndroidRuntime|FATAL" shots/log.txt | head; true
