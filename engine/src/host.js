/* Uygulama ile oyun arasındaki köprü. Oyun yalnız HOST'u bilir, React Native'i bilmez. */
(function(){
  var rn=window.ReactNativeWebView,timer=0,last=null;
  function post(m){if(rn)rn.postMessage(JSON.stringify(m))}
  function flush(){if(timer){clearTimeout(timer);timer=0}if(last!==null){post({t:'save',data:last});last=null}}
  var H=window.HOST={mode:'full',post:post,flush:flush,
    save:function(s){last=JSON.stringify(s);if(!timer)timer=setTimeout(flush,250)},
    exit:function(){flush();post({t:'exit'})},
    // oyuncu izleyince cb(verilen cıvata) çağrılır; reklam yoksa ya da yarıda kapatılırsa 0 gelir
    ad:function(n,cb){if(H.adCb||!H.adsLeft)return;H.adCb=cb;post({t:'ad',amount:n})},
    adDone:function(n,left){var f=H.adCb;H.adCb=null;H.adsLeft=left;if(f)f(n)},
    back:function(){if(!(window.__back&&window.__back()))H.exit()},
    start:function(c){if(H.on)return;H.on=1;H.mode=c.mode;H.dil=c.lang;H.exitButton=c.exitButton;H.adsLeft=c.adsLeft||0;if(c.save)try{localStorage.civata=c.save}catch(e){}
      var e=document.createElement('script');e.src='game.js';document.body.appendChild(e)}};
  document.addEventListener('visibilitychange',function(){if(document.hidden)flush()});
  window.addEventListener('error',function(e){post({t:'error',message:String(e.message).slice(0,300)})});
  if(rn)post({t:'ready'});else H.start({mode:new URLSearchParams(location.search).get('mode')||'full'});
})();
