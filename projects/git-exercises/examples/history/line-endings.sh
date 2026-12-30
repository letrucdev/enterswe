git init -q
# The setting that Git for Windows installs by default
git config core.autocrlf true
echo "Milk coffee 29000" > menu.txt
git add menu.txt
echo "* text=auto eol=lf" > .gitattributes
git add .gitattributes
git commit -q -m "Store and check out LF"
rm menu.txt
git restore menu.txt
git ls-files --eol menu.txt
