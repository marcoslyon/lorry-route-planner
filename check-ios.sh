mkdir -p shots; A=app.lorryroutes.test
U=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];l=[x for k in sorted(d) if 'iOS' in k for x in d[k] if x['name'].startswith('iPhone')];print(l[-1]['udid'])")
xcrun simctl boot $U; xcrun simctl bootstatus $U -b >/dev/null; xcrun simctl install $U /tmp/sim/Build/Products/Debug-iphonesimulator/App.app
xcrun simctl privacy $U grant location-always $A; xcrun simctl location $U set 52.7077,-2.754
xcrun simctl launch --console-pty $U $A > shots/log.txt 2>&1 &
sleep 4; xcrun simctl io $U screenshot shots/0-open.png
W() { n=0; until grep -qE "SELFTEST ($1|FAILED|done)" shots/log.txt; do sleep 1; n=$((n+1)); [ $n -gt 170 ] && return 1; done; }
W "screen home"; xcrun simctl io $U screenshot shots/1-home.png; W "screen routes"; xcrun simctl io $U screenshot shots/2-routes.png
W 'drive ."i":0'; xcrun simctl location $U start --speed=12 --interval=1 52.7077,-2.754 52.7100,-2.7560 52.7170,-2.7480 52.7300,-2.7400
W "screen drive"; xcrun simctl io $U screenshot shots/3-drive.png; W "background now"; xcrun simctl launch $U com.apple.Preferences; sleep 5; xcrun simctl io $U screenshot shots/4-background.png; W done
grep -o "SELFTEST.*" shots/log.txt > shots/selftest.txt; cat shots/selftest.txt; tail -5 shots/log.txt; true
