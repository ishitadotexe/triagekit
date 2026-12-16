#!/usr/bin/env bash
set -euo pipefail
export GH_PAGER=cat
cd "$(dirname "$0")"
command -v gh >/dev/null || { echo 'Install GitHub CLI first. On macOS with Homebrew, run brew install gh'; exit 1; }
gh auth status --hostname github.com >/dev/null 2>&1 || gh auth login --hostname github.com --web --git-protocol https
owner=$(gh api user --jq .login)
repo="$owner/triagekit"
echo "This will publish $repo publicly and enable GitHub Pages from main/docs."
read -r -p "Type publish to continue: " answer
[[ "$answer" = publish ]] || exit 1
git rev-parse --verify main >/dev/null
if ! git remote get-url origin >/dev/null 2>&1; then
  gh repo create "$repo" --public --source=. --remote=origin --description "Explainable browser-based GitHub issue classifier with local retraining"
fi
case "$(git remote get-url --push origin)" in
  "https://github.com/$repo"|"https://github.com/$repo.git"|"git@github.com:$repo.git") ;;
  *) echo "Unexpected remote. Check git remote -v."; exit 1 ;;
esac
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push -u origin main
if url=$(gh api "repos/$repo/pages" --jq .html_url 2>/dev/null); then
  echo "$url"
else
  echo "Enabling GitHub Pages from main/docs..."
  gh api --method POST "repos/$repo/pages" -f 'source[branch]=main' -f 'source[path]=/docs' --jq .html_url
fi
echo "Check deployment in https://github.com/$repo/actions"
