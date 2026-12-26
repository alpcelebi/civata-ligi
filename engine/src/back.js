// Android: geri tuşu ve arka planda ses
window.__back=()=>{if(edit){editPad(false);return true}if($('#wel').classList.contains('on')){$('#wok').click();return true}if($('#tur').classList.contains('on')){$('#tub').click();return true}if($('#zor').classList.contains('on')){$('#zrb').click();return true}if($('#hik').classList.contains('on')){$('#hkb').click();return true}if(G.st==='scene'){home();hikOpen();return true}if($('#tow').classList.contains('on')){$('#twb').click();return true}if($('#mis').classList.contains('on')){$('#mok').click();return true}if(G.st==='perk')return true;if($('#set').classList.contains('on')){$('#sok').click();return true}if($('#wait').classList.contains('on'))return true;if(G.st==='fight'||G.st==='intro'||G.st==='ko'){if(G.st==='ko')home();else pause();return true}if(G.st==='pause'){$('#again').click();return true}if(G.st==='pick'){$('#back').click();return true}if(G.st==='end'){home();return true}return false};
document.addEventListener('visibilitychange',()=>{if(document.hidden)snd.ac?.suspend();else snd.ac?.resume()});
// uygulamadan doğrudan tek dövüş açma
function quickDuel(){$('#wel').classList.remove('on');$('#chg').style.visibility='hidden';let f;do f=Math.random()*45|0;while(f===picks[0]);G.mode='duel';picks[1]=f;stepI=0;S={w:[0,0],round:1,lg:0};begin()}
// iPhone'da geri tuşu yok: oyunun ana menüsüne çıkış düğmesi
if(HOST.exitButton&&HOST.mode==='full'){const b=document.createElement('button');b.id='cik';b.setAttribute('aria-label',HOST.dil==='tr'?'Çıkış':'Exit');b.textContent='‹';b.style.cssText='position:absolute;left:10px;top:10px;width:48px;height:48px;z-index:5;font:900 34px/1 inherit;border:0;border-radius:8px;background:#4a2b26;color:#fff6e6';b.onclick=()=>HOST.exit();$('#home').append(b)}

// ödüllü reklam: maç sonunda (hikâye, turnuva, kule dahil) ve Ödüller ekranında
{const AL=150,UST=500,mk=(id,yer)=>{const b=document.createElement('button');b.id=id;b.className='cta';b.style.cssText='background:#ffc533;color:#2a1512';b.style.display='none';yer(b);return b};
const so=mk('rks',b=>$('#again').before(b)),go=mk('rkg',b=>{b.style.margin='10px 0 0';b.style.flex='none';$('#rwb').before(b)});
let kaz=0;const mik=n=>Math.min(UST,Math.max(AL,n|0)),yaz=(b,n)=>{b.disabled=false;b.dataset.n=n;b.textContent=`Reklam izle: +${n} cıvata`;b.style.display=HOST.adsLeft>0?'':'none'};
HOST.kazanc=n=>{kaz=n};HOST.sonuc=()=>{G.mode==='two'?so.style.display='none':yaz(so,mik(kaz));kaz=0};HOST.mola=()=>{so.style.display='none'};HOST.odulAc=()=>yaz(go,AL);
const izle=(b,bitti)=>b.onclick=()=>{b.disabled=true;b.textContent='Reklam yükleniyor…';snd.ac?.suspend();HOST.ad(+b.dataset.n,n=>{snd.ac?.resume();if(n>0){store.cv=(store.cv||0)+n;save();cvUI();snd.buy();toast(`+${n} cıvata eklendi`);bitti()}else{b.disabled=false;b.textContent='Şu an reklam yok, tekrar dene'}})};
izle(so,()=>{so.style.display='none';HOST.post({t:'reward',amount:0})});izle(go,()=>{misUI();HOST.odulAc()})}
