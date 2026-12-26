"""Oyun motorunu (engine/src/game.html) uygulamaya gömülecek dosyalara çevirir -> engine/dist"""
import re,shutil,os,subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)));shutil.rmtree('dist',ignore_errors=True);os.makedirs('dist');os.makedirs('.tmp',exist_ok=True)
s=open('src/game.html',encoding='utf8').read()
s=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>','<link rel="stylesheet" href="font.css">',s)
s=re.sub(r'<script type="importmap">.*?</script>\n?','',s,flags=re.S)
m=re.search(r'<script type="module">(.*?)</script>',s,re.S);js=m[1]
def r(a,b):
    global js
    assert js.count(a)==1,(js.count(a),a[:80]);js=js.replace(a,b)
back=open('src/back.js',encoding='utf8').read()
r("localStorage.civata=JSON.stringify(store)}catch{}}","localStorage.civata=JSON.stringify(store)}catch{}HOST.save(store)}")
r("function pay(n){","function pay(n){HOST.post({t:'reward',amount:n});HOST.kazanc?.(n);")
r("'none':'';show('end')}\nlet was","'none':'';show('end');HOST.sonuc?.()}\nlet was")
r("'none':'';show('end')}\n$('#pause')","'none':'';show('end');HOST.mola?.()}\n$('#pause')")
r("function misUI(){","function misUI(){HOST.odulAc?.();")
r("$('#menu').onclick=()=>{snd.ui();home()}","$('#menu').onclick=()=>{snd.ui();if(HOST.mode==='duel')HOST.exit();else home()}")
r("boot().catch(",back+"\nboot().then(()=>{HOST.post({t:'booted'});if(HOST.mode==='duel')quickDuel()}).catch(")
open('.tmp/entry.js','w',encoding='utf8').write(js)
# game.js, kayıt SQLite'tan gelince host.js tarafından yüklenir
s=s[:m.start()]+'<script src="host.js"></script>'+s[m.end():]
assert 'https://' not in s
open('dist/index.html','w',encoding='utf8').write(s)
shutil.copy('src/host.js','dist/host.js')
for d in('tr','en'):shutil.copy(f'src/ses_{d}.js',f'dist/ses_{d}.js') # robot sesleri
for f in('ses_fx.js','muzik.js'):shutil.copy('src/'+f,'dist/'+f) # efektler (CC0) ve müzik
subprocess.run(['npx','esbuild','.tmp/entry.js','--bundle','--minify','--format=iife','--target=chrome80','--outfile=dist/game.js','--log-level=error'],check=True)
css=''
for w in(500,700,900):
    for sub,u in(('latin-ext','U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+1E00-1E9F,U+20A0-20C0'),('latin','U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+2000-206F,U+20AC,U+2122,U+25CF')):
        f=f'saira-condensed-{sub}-{w}-normal.woff2';shutil.copy('../node_modules/@fontsource/saira-condensed/files/'+f,'dist/'+f)
        css+="@font-face{font-family:'Saira Condensed';font-weight:%d;font-display:swap;src:url(%s) format('woff2');unicode-range:%s}\n"%(w,f,u)
open('dist/font.css','w').write(css);shutil.rmtree('.tmp');print('engine/dist hazir')
