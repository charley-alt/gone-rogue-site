/* Gone Rogue: cookie consent + Google Analytics (loads only after Accept) */
(function(){
  var GA_ID='G-X6CCZ1SRRD', KEY='gr-cookie-consent';
  function get(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
  function set(v){try{localStorage.setItem(KEY,v);}catch(e){}}
  function loadGA(){
    if(window.__grGA)return; window.__grGA=true;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){dataLayer.push(arguments);};
    gtag('js',new Date()); gtag('config',GA_ID,{anonymize_ip:true});
    var s=document.createElement('script'); s.async=true;
    s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;
    document.head.appendChild(s);
  }
  function clearGA(){
    document.cookie.split(';').forEach(function(c){
      var n=c.split('=')[0].trim();
      if(/^_ga/.test(n)){
        var h=location.hostname.replace(/^www\./,'');
        ['', '; domain=.'+h, '; domain='+location.hostname].forEach(function(d){
          document.cookie=n+'=; Max-Age=0; path=/'+d;
        });
      }
    });
  }
  function banner(){
    if(document.getElementById('gr-cookie'))return;
    var b=document.createElement('div'); b.id='gr-cookie';
    b.setAttribute('role','dialog'); b.setAttribute('aria-label','Cookie choice');
    b.innerHTML='<p>I use Google Analytics cookies to see how people find and use this site. They only switch on if you say yes. <a href="/privacy#cookies">More in my privacy policy</a>.</p><div><button type="button" data-c="no">No thanks</button><button type="button" data-c="yes">Accept</button></div>';
    var st=document.createElement('style');
    st.textContent='#gr-cookie{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;background:#121311;color:#f4f3ee;border:1px solid rgba(205,242,58,.35);border-radius:14px;padding:18px 20px;font:15px/1.55 Archivo,system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.35);display:flex;gap:16px;align-items:center;flex-wrap:wrap}#gr-cookie p{margin:0;flex:1 1 260px}#gr-cookie a{color:#cdf23a}#gr-cookie div{display:flex;gap:10px}#gr-cookie button{font:600 14px Archivo,system-ui,sans-serif;border-radius:999px;padding:10px 18px;cursor:pointer;border:1px solid #f4f3ee;background:transparent;color:#f4f3ee}#gr-cookie button[data-c=yes]{background:#cdf23a;border-color:#cdf23a;color:#121311}#gr-cookie button:focus-visible{outline:2px solid #cdf23a;outline-offset:2px}';
    document.head.appendChild(st); document.body.appendChild(b);
    b.addEventListener('click',function(e){
      var c=e.target.getAttribute&&e.target.getAttribute('data-c'); if(!c)return;
      set(c==='yes'?'granted':'denied');
      if(c==='yes')loadGA(); else clearGA();
      b.remove();
    });
  }
  window.grCookieSettings=function(){ set(''); banner(); };
  var v=get();
  if(v==='granted')loadGA();
  else if(v!=='denied'){
    if(document.body)banner(); else document.addEventListener('DOMContentLoaded',banner);
  }
})();
