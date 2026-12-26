# Cıvata Ligi

Expo SDK 58, TypeScript, SQLite, AdMob ödüllü reklam. Dövüş motoru three.js, WebView içinde ve çevrimdışı.

## APK
`apk-olustur.command` dosyasına çift tıkla ya da `npm ci && npm run apk`.
İlk seferde EAS, projeyi hesabında açmayı ve imza anahtarı üretmeyi sorar: ikisine de evet.
Expo Go'da çalışmaz (reklam ve gömülü motor yerel kod ister).

## Katmanlar
- `src/domain`: kurallar ve arayüzler, hiçbir kütüphaneyi tanımaz
- `src/application`: kullanım senaryoları (reklamla ödülü ikiye katlama, cıvata satışı)
- `src/infrastructure`: SQLite, AdMob, mağaza ödemesi, motor köprüsü
- `src/presentation`: ekranlar, diller
- `src/container.ts`: hangi arayüze hangi sınıfın verileceği, tek yer
- `engine/src/game.html`: oyun motoru. Değişince `npm run engine`
- `plugins/withGameEngine.js`: motoru APK'ya koyar, ekranı 60 Hz'e sabitler

## Komutlar
`npm test`, `npm run typecheck`, `npm run engine`

## Reklam kimlikleri
Şu an Google'ın herkese açık test kimlikleri var (Android ve iPhone). `production` derlemesi test kimliğiyle bilerek hata verir.
Gerçek kimlikler gelince:
- `app.json`: hem `react-native-google-mobile-ads` hem `withStoreRules` içindeki `androidAppId` / `iosAppId`
- EAS ortam değişkenleri: `EXPO_PUBLIC_ADMOB_REWARDED_ANDROID`, `EXPO_PUBLIC_ADMOB_REWARDED_IOS`

iPhone'da kullanıcı takibi yok: takip izni sorulmaz, yalnız kişiselleştirilmemiş reklam istenir. App Store gizlilik formu buna göre doldurulur.

## Yayın
Adımlar, satış paketleri ve mağaza formlarının cevapları `YAYIN.md` içinde.
Site: `python3 docs/uret.py eposta@adres.com`, sonra GitHub Pages `docs` klasöründen yayınlanır.

## Ses kaynakları
Efektler CC0 lisanslı kayıtlardan karıştırıldı: Kenney, OpenGameArt ve Freesound (`game-sound-effects` paketi).

## Haklar
© 2026 alperencodes. Tüm hakları saklıdır. Kod incelenebilir, izinsiz kopyalanamaz ve yayınlanamaz.
