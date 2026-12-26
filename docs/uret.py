"""GitHub Pages sitesi: python3 docs/uret.py eposta@adres.com"""
import sys,os,html
os.chdir(os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv)<2 or '@' not in sys.argv[1]:sys.exit('E-posta gerekli: python3 docs/uret.py eposta@adres.com')
M=html.escape(sys.argv[1]);A=f'<a href="mailto:{M}">{M}</a>'
G='https://policies.google.com/technologies/partner-sites'
JS='''const d=document.documentElement,q=s=>document.querySelector(s),s=l=>{d.lang=l;q('#dil').textContent=l==='tr'?'English':'Türkçe';document.title=d.dataset[l];try{localStorage.dil=l}catch{};window.dilDegisti&&dilDegisti()};let l;try{l=localStorage.dil}catch{}s(new URLSearchParams(location.search).get('lang')||l||((navigator.language||'tr').startsWith('tr')?'tr':'en'));q('#dil').onclick=()=>s(d.lang==='tr'?'en':'tr')'''
I=lambda t,e:f'<span lang="tr">{t}</span><span lang="en">{e}</span>'
def kafa(tr,en,ek=''):return f'''<!doctype html>
<html lang="tr" data-tr="{tr}" data-en="{en}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{tr}</title><meta name="theme-color" content="#2a1512"><link rel="icon" href="img/ikon.png"><link rel="stylesheet" href="stil.css">{ek}</head>'''
ALT=f'''<footer><div class="ic"><a href="gizlilik.html">{I('Gizlilik politikası','Privacy policy')}</a><a href="destek.html">{I('Destek','Support')}</a><a href="reklam-bildir.html">{I('Reklam bildir','Report an ad')}</a><a href="mailto:{M}">{M}</a><span>© 2026 alperencodes</span></div></footer>'''
def sayfa(f,tr,en,TR,EN):
    open(f,'w',encoding='utf8').write(kafa(tr+' | Cıvata Ligi',en+' | Cıvata Ligi')+f'''
<body class="duz"><header class="ust"><div class="ic"><a class="ev" href="./">Cıvata Ligi</a><button class="dil" id="dil" type="button">English</button></div></header><div class="bariyer"></div>
<main class="sayfa"><div class="ic"><div lang="tr"><h1>{tr}</h1>{TR}</div><div lang="en"><h1>{en}</h1>{EN}</div></div></main>{ALT}<script>{JS}</script></body></html>
''')
sayfa('gizlilik.html','Gizlilik politikası','Privacy policy',f'''<p>Son güncelleme: 26 Aralık 2026</p>
<p>Cıvata Ligi'ni alperencodes geliştiriyor. Oyunda üyelik yok. Adını, e-postanı, rehberini ya da konumunu istemiyoruz ve kendi sunucumuzda oyuncu verisi tutmuyoruz.</p>
<h2>Oyun kaydın</h2><p>Robotların, cıvataların, ayarların ve satın alma kayıtların telefonunda saklanır. Uygulamayı silersen bunlar da silinir. Telefonunun yedekleme özelliği açıksa kaydın bir kopyası Google ya da Apple hesabındaki yedeğe girebilir. O kopyaya biz erişemeyiz.</p>
<h2>Reklamlar</h2><p>Ödüllü reklamları Google AdMob gösterir. Google bunun için IP adresini (yaklaşık konum buradan çıkarılabilir), reklam ve cihaz kimliklerini, reklamla etkileşimini ve hata bilgilerini işleyebilir. Bu bilgiler reklam göstermek, ölçmek ve sahte tıklamaları önlemek için kullanılır. Ayrıntılar <a href="{G}">Google'ın sayfasında</a>.</p>
<p>iPhone sürümünde kullanıcı takibi yapılmaz ve yalnızca kişiselleştirilmemiş reklam istenir. Android'de reklam kimliğini telefon ayarlarından sıfırlayabilir ya da silebilirsin. Yasanın izin gerektirdiği ülkelerde seçimin sorulur. Bu seçimi uygulamanın ana ekranındaki "Reklam gizlilik seçimleri" düğmesinden değiştirebilirsin.</p>
<h2>Satın almalar</h2><p>Ödemeyi Google Play ya da App Store alır. Kart bilgilerin bize gelmez. Uygulama yalnızca hangi paketin alındığını ve işlem numarasını telefonunda tutar, böylece aynı alışveriş iki kez işlenmez.</p>
<h2>Çocuklar</h2><p>Oyun 13 yaşından küçük çocuklara yönelik değildir. Çocuğunun verisiyle ilgili bir endişen varsa bize yaz.</p>
<h2>Hakların</h2><p>Telefonundaki oyun verisini uygulamayı silerek yok edebilirsin. KVKK ve GDPR kapsamındaki soruların ve taleplerin için {A} adresine yazabilirsin.</p>
<h2>Değişiklikler</h2><p>Politika değişirse yeni hâlini tarihiyle birlikte bu sayfada yayınlarız.</p>''',f'''<p>Last updated: 26 December 2026</p>
<p>Cıvata Ligi is developed by alperencodes. The game has no accounts. We do not ask for your name, email, contacts or location, and we keep no player data on servers of our own.</p>
<h2>Your save</h2><p>Your robots, bolts, settings and purchase records are stored on your phone. Uninstalling the app deletes them. If your phone's backup feature is on, a copy of the save may be included in the backup in your Google or Apple account. We cannot access that copy.</p>
<h2>Ads</h2><p>Rewarded ads are served by Google AdMob. To do this, Google may process your IP address (which can indicate approximate location), advertising and device identifiers, your interactions with ads, and diagnostic data. It is used to show and measure ads and to prevent invalid clicks. See <a href="{G}">Google's page</a> for details.</p>
<p>The iPhone version does not track you and requests only non-personalised ads. On Android you can reset or delete your advertising ID in the phone's settings. Where the law requires consent, you are asked for your choice. You can change it with the ad privacy button on the app's home screen.</p>
<h2>Purchases</h2><p>Payments are handled by Google Play or the App Store. We never receive your card details. The app stores only the pack you bought and its transaction number on your phone, so that the same purchase is not processed twice.</p>
<h2>Children</h2><p>The game is not directed at children under 13. If you have a concern about your child's data, write to us.</p>
<h2>Your rights</h2><p>You can erase the game data on your phone by uninstalling the app. For questions and requests under the GDPR or Türkiye's KVKK, write to {A}.</p>
<h2>Changes</h2><p>If this policy changes, we publish the new version on this page with its date.</p>''')
sayfa('destek.html','Destek','Support',f'''<p>Bir hata gördüysen ya da satın aldığın cıvata gelmediyse {A} adresine yaz. Telefon modelini ve ne olduğunu eklersen daha çabuk çözeriz.</p>
<h2>Satın aldığım cıvata gelmedi</h2><p>İnternete bağlıyken uygulamayı kapatıp yeniden aç, ana ekranda bekleyen ödeme kendiliğinden işlenir.</p>
<h2>Telefon değiştirdim</h2><p>Oyun kaydı telefonda durur, hesaba bağlı değildir. Yeni telefona ancak telefonun kendi yedeğiyle taşınır. Daha önce alınmış cıvata paketleri yeni telefona geri yüklenemez.</p>
<h2>İade</h2><p>İadeleri ödemeyi alan mağaza yapar: <a href="https://support.google.com/googleplay/answer/2479637">Google Play</a> ya da <a href="https://reportaproblem.apple.com">App Store</a>.</p>''',f'''<p>If you found a bug, or bolts you bought did not arrive, write to {A}. Tell us your phone model and what happened so we can fix it faster.</p>
<h2>Bolts I bought did not arrive</h2><p>Close and reopen the app while online. A waiting payment is processed on the home screen by itself.</p>
<h2>I changed phones</h2><p>The save lives on the phone and is not tied to an account. It moves to a new phone only through the phone's own backup. Bolt packs bought earlier cannot be restored on the new phone.</p>
<h2>Refunds</h2><p>Refunds are handled by the store that took the payment: <a href="https://support.google.com/googleplay/answer/2479637">Google Play</a> or the <a href="https://reportaproblem.apple.com">App Store</a>.</p>''')
sayfa('reklam-bildir.html','Reklam bildir','Report an ad',f'''<p>Uygunsuz ya da yaşa uygun olmayan bir reklam gördüysen {A} adresine yaz. Şunları ekle:</p><ul><li>Reklamın ekran görüntüsü ya da reklamı veren firmanın adı</li><li>Gördüğün tarih ve yaklaşık saat</li><li>Telefonunun modeli</li></ul><p>Reklamı inceler, gerekirse AdMob'da engelleriz. Reklamın üzerindeki bilgi simgesinden Google'a da doğrudan bildirebilirsin.</p>''',f'''<p>If you saw an inappropriate ad, or one that is not suitable for the player's age, write to {A}. Please include:</p><ul><li>A screenshot of the ad or the advertiser's name</li><li>The date and approximate time</li><li>Your phone model</li></ul><p>We review it and block it in AdMob if needed. You can also report it directly to Google from the information icon on the ad.</p>''')
import re
t=open('index.sablon.html',encoding='utf8').read()
t=re.sub(r'\{\{(.*?)\|\|(.*?)\}\}',lambda m:I(m[1],m[2]),t,flags=re.S)
ek='<meta name="description" content="60 robotla arena dövüşü. İnternetsiz oynanır."><meta property="og:title" content="Cıvata Ligi"><meta property="og:description" content="60 robotla arena dövüşü. İnternetsiz oynanır."><meta property="og:image" content="https://alpcelebi.github.io/civata-ligi/img/paylas.jpg">'
open('index.html','w',encoding='utf8').write(kafa('Cıvata Ligi | Robot dövüşü','Cıvata Ligi | Robot fighting game',ek)+t.replace('@@ALT',ALT).replace('@@ROBOT',open('robotlar.json',encoding='utf8').read()).replace('@@JS',JS))
open('.nojekyll','w').close();print('hazır')
