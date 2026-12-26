#!/bin/bash
# Çift tıkla: mağazaya gidecek paketleri Expo hesabında derletir. Android: .aab, iPhone: .ipa
cd "$(dirname "$0")" || exit 1
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH" EAS_NO_VCS=1
LOG=derleme.txt; : > "$LOG"
yaz(){ echo "$1"; echo "$1" >> "$LOG"; }
command -v npm >/dev/null || { yaz "HATA: Node.js bulunamadı."; read -r; exit 1; }
trap 'yaz "DURDU"; read -r' ERR
set -e
EAS="npx --yes eas-cli@latest"
npm ci && npm run typecheck
yaz "kütüphaneler tamam"
$EAS whoami || $EAS login
yaz "Expo girişi tamam"
echo; echo "1/2 Android (.aab)"
# ilk derlemede "Generate a new Android Keystore?" sorusuna evet der; anahtar Expo hesabında saklanır
/usr/bin/expect <<'X' | tee -a "$LOG"
set timeout 900
spawn npx --yes eas-cli@latest build -p android --profile production --no-wait
expect {
  -re "Generate a new Android Keystore" { sleep 1; send "\r"; exp_continue }
  -re "(E|e)rror|failed" { exp_continue }
  eof
}
X
yaz "Android gönderildi"
echo; echo "2/2 iPhone (.ipa). Apple hesabı girişini burada sen yaparsın, şifre kayda yazılmaz."
$EAS build -p ios --profile production --no-wait
yaz "iPhone gönderildi"; yaz "BİTTİ"; read -r
