# Yayın rehberi

Uygulama kimliği iki mağazada da `com.alperencodes.civataligi`.

Mağaza metinleri ve görselleri `magaza` klasöründe. Gizlilik: https://alpcelebi.github.io/civata-ligi/gizlilik.html, destek: https://alpcelebi.github.io/civata-ligi/destek.html

## 1. Satış paketleri

Kimlikler harfi harfine aynı olmalı. Fiyatı mağaza panelinde sen girersin, uygulama oradan okur.

| Kimlik | Ad | İçerik | Tür (App Store) | Fiyat |
|---|---|---|---|---|
| `civata_5000` | 5.000 cıvata | 5.000 cıvata | Consumable | 20 TL |
| `civata_15000` | 15.000 cıvata | 15.000 cıvata | Consumable | 50 TL |
| `civata_40000` | 40.000 cıvata | 40.000 cıvata | Consumable | 100 TL |

App Store hazır fiyat basamakları kullanır, oradaki en yakın tutarı seç.

- Google Play: Tek seferlik ürünler bölümünden ekle ve etkinleştir. Ürün eklemeden önce, satın alma izni olan bir sürümü (AAB) panele yüklemiş olman gerekebilir.
- App Store: Uygulama içi satın almalar bölümünden ekle, her birine satın alma ekranının görüntüsünü koy. İlk ürünler uygulama sürümüyle birlikte incelemeye gider. Ücretli uygulama sözleşmesi, banka ve vergi bilgileri tamam olmadan ürünler listelenmez.

## 2. Reklam kimlikleri

AdMob'da "Cıvata Ligi" adıyla iki uygulama (Android, iOS), her birinde bir ödüllü reklam birimi.
- Uygulama kimlikleri (`~` içeren): `app.json`, iki yerde
- Reklam birimi kimlikleri (`/` içeren): `eas.json` > `build.production.env` içinde `EXPO_PUBLIC_ADMOB_REWARDED_ANDROID` ve `EXPO_PUBLIC_ADMOB_REWARDED_IOS`

`production` derlemesi test kimliğiyle bilerek durur.

Oyuncu reklamdan maç kazancı kadar cıvata alır (en az 150, en çok 500), günde en çok 15 kez. Sayılar `src/domain/rewardPolicy.ts` içinde.

## 3. Google Play: Veri güvenliği formu

- Veri toplanıyor ya da paylaşılıyor mu: Evet (reklam kütüphanesi). Aktarımda şifreli: Evet. Hesap oluşturma: Yok.
- Yaklaşık konum: toplanıyor ve paylaşılıyor
- Uygulama etkileşimleri: toplanıyor ve paylaşılıyor
- Kilitlenme günlükleri ve tanılama: toplanıyor ve paylaşılıyor
- Cihaz ya da diğer kimlikler: toplanıyor ve paylaşılıyor
- Amaç: reklamcılık, analiz, sahtekârlığı önleme
- Reklam kimliği beyanı: Evet, reklam için
- Uygulamada reklam var: Evet. Hedef yaş: 13 ve üzeri

## 4. App Store: Uygulama gizliliği

- Kaba konum, cihaz kimliği, ürün etkileşimi, reklam verileri, kilitlenme ve performans verileri: toplanıyor
- Amaç: üçüncü taraf reklamcılığı, analiz
- İzleme (tracking): Hayır. Uygulama takip izni istemez, yalnız kişiselleştirilmemiş reklam ister.
- "Kullanıcıya bağlı" işaretini göndermeden önce AdMob'un gizlilik bildirimiyle karşılaştır.

## 5. Yaş derecelendirme anketi

Çizgi film tarzı robot dövüşü var, kan ve gerçekçi şiddet yok. Sohbet, kullanıcı içeriği, kumar yok. Uygulama içi satın alma ve reklam var.

## 6. App Store inceleme notu

> The game has no login. It is in Turkish. Rewarded ads are optional: they appear as "Reklam izle" on the home screen, after a match and on the rewards screen. Our AdMob app is new, so ads may not fill during review; the game works fully without them. In-app purchases are under "Cıvata al" on the home screen and are all consumable. An ad can be reported from "Reklam bildir" on the home screen.

## 7. Derleme ve gönderme

1. `apk-olustur.command` ile test APK'sı al, telefonda dene.
2. Satın almayı test etmek için sürümü Play'de iç teste, iPhone'da TestFlight'a yükle. Mağazadan gelmeyen APK'da ürünler listelenmez.
3. `npx eas-cli build -p all --profile production`
4. `npx eas-cli submit -p android` ve `npx eas-cli submit -p ios`
