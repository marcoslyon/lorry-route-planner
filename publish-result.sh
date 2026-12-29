# Puts the built app and the check pictures on the branch built-<name>, replacing the last ones.
mkdir -p /tmp/res shots && cp -r shots /tmp/res/; [ -f "$2" ] && cp "$2" /tmp/res/
cd /tmp/res && git init -q -b "built-$1" && git config user.name "github-actions[bot]" && git config user.email "41898282+github-actions[bot]@users.noreply.github.com" && git add -A && git commit -qm "Built by the Phone apps workflow"
git -c http.extraheader="AUTHORIZATION: basic $(printf 'x-access-token:%s' "$GH_TOKEN" | base64 | tr -d '\n')" push -qf "https://github.com/$GITHUB_REPOSITORY.git" "built-$1"
