#!/bin/bash
# Çift tıkla: mağazaya gidecek paketleri Expo hesabında derletir. Android: .aab, iPhone: .ipa
cd "$(dirname "$0")" || exit 1
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH" EAS_NO_VCS=1
command -v npm >/dev/null || { echo "Node.js bulunamadı."; read -r; exit 1; }
set -e
trap 'echo; echo "Durdu. Yukarıdaki hatayı Claude sohbetine yapıştır."; read -r' ERR
npm ci
npm run typecheck
npx --yes eas-cli@latest whoami || npx --yes eas-cli@latest login
echo; echo "1/2 Android (.aab)"; npx --yes eas-cli@latest build -p android --profile production --no-wait
echo; echo "2/2 iPhone (.ipa). Apple hesabına girişi burada sen yaparsın."; npx --yes eas-cli@latest build -p ios --profile production --no-wait
echo; echo "İki derleme de Expo'ya gönderildi. expo.dev üzerinden izlenir."; read -r
