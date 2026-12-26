#!/bin/bash
# Çift tıkla: kütüphaneleri kurar, denetler ve APK'yı Expo hesabında (EAS) derletir.
cd "$(dirname "$0")" || exit 1
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH" EAS_NO_VCS=1
command -v npm >/dev/null || { echo "Node.js bulunamadı."; read -r; exit 1; }
set -e
trap 'echo; echo "Durdu. Yukarıdaki hatayı Claude sohbetine yapıştır."; read -r' ERR
npm ci
npm run typecheck
npx --yes eas-cli@latest whoami || npx --yes eas-cli@latest login
npx --yes eas-cli@latest build -p android --profile preview
echo; echo "Bitti. Üstteki bağlantıyı telefonda aç, APK'yı kur."; read -r
