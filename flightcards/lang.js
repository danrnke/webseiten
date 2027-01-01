// Sprache aus der Adresse (?lang=de / ?lang=en), sonst aus dem Browser. Es wird nichts gespeichert.
(function(){
  var wahl=/[?&]lang=(de|en)/.exec(location.search);
  var lang=wahl?wahl[1]:((navigator.language||'en').toLowerCase().indexOf('de')===0?'de':'en');
  function set(l){document.documentElement.lang=l;
    document.querySelectorAll('.lang button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.set===l)});
    document.querySelectorAll('a[data-start]').forEach(function(a){a.href=l==='de'?'index.html?lang=de':'index-en.html'});
    var t=document.querySelector('meta[name="title-'+l+'"]');if(t)document.title=t.content;}
  document.addEventListener('DOMContentLoaded',function(){
    document.querySelectorAll('.lang button').forEach(function(b){b.onclick=function(){set(b.dataset.set)}});set(lang)});
  document.documentElement.lang=lang;
})();
