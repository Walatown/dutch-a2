#!/bin/sh
# Build the site and publish it to the gh-pages branch (GitHub Pages serves that branch).
set -e
cd "$(dirname "$0")"
npm run build
touch dist/.nojekyll
cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git -c user.name="Polina Terentjeva" -c user.email="210712048+Walatown@users.noreply.github.com" commit -qm "Publish site"
git -c credential.https://github.com.helper= -c 'credential.https://github.com.helper=!gh auth git-credential' \
  push -qf https://Walatown@github.com/Walatown/dutch-a2.git gh-pages
rm -rf .git
echo "Published: https://walatown.github.io/dutch-a2/"
