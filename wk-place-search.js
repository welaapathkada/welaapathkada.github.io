/* Welapathkada place search — type to filter birth-place dropdowns.
   Sinhala mode: local Sri Lanka places only, exactly as before (Rule #55).
   English mode (Dilshan 2026-12-14: "world city okkom select krnn nemei
   type krnna"): TYPE any city in the world. Results come from the free,
   no-key Open-Meteo geocoding API (GeoNames data, returns lat/lon + IANA
   time zone), merged with the saved places (Sri Lanka hospitals + the
   bundled 115 world cities) so search still works if the API is down.
   The dropdown itself is hidden in English — typing is the way in.
   A picked city is added to HOSPITALS / PLACES as a WORLD entry, so every
   existing calculation path uses its lat/lon/tz unchanged, and it is kept
   in sessionStorage so a language-toggle reload (chart) restores it. */
(function(){
"use strict";
var IDS=['f-hosp','bc-place','d60-place','calc-place','stars-place','rect-place','houses-place','f-place','tk-place'];
var CONS={'ක':'ka','ඛ':'kha','ග':'ga','ඝ':'gha','඙':'nga','ච':'cha','ඡ':'chha','ජ':'ja','ඣ':'jha','ඤ':'nya','ට':'ta','ඨ':'tha','ඩ':'da','ඪ':'dha','ණ':'na','ත':'tha','ථ':'tha','ද':'da','ධ':'dha','න':'na','ප':'pa','ඵ':'pha','බ':'ba','භ':'bha','ම':'ma','ය':'ya','ර':'ra','ල':'la','ව':'wa','ශ':'sha','ෂ':'sha','ස':'sa','හ':'ha','ළ':'la','ෆ':'fa'};
var VOW={'අ':'a','ආ':'aa','ඇ':'ae','ඈ':'ae','ඉ':'i','ඊ':'ii','උ':'u','ඌ':'uu','එ':'e','ඒ':'ee','ඓ':'ai','ඔ':'o','ඕ':'oo','ඖ':'au','ඍ':'ru'};
var SIGN={'ා':'aa','ැ':'ae','ෑ':'ae','ි':'i','ී':'ii','ු':'u','ූ':'uu','ෙ':'e','ේ':'ee','ෛ':'ai','ො':'o','ෝ':'oo','ෞ':'au','ෘ':'ru','ං':'n','ඃ':'h'};
function translit(s){
  var out='',i,ch;
  for(i=0;i<s.length;i++){ch=s[i];
    if(CONS[ch]){var base=CONS[ch],next=s[i+1];
      if(next==='්'){out+=base.slice(0,-1);i++;}
      else if(SIGN[next]){out+=base.slice(0,-1)+SIGN[next];i++;}
      else out+=base;}
    else if(VOW[ch])out+=VOW[ch];
    else if(SIGN[ch])out+=SIGN[ch];
    else if(ch!=='්')out+=ch;}
  return out;
}
function norm(s){return translit(String(s||'').toLowerCase()).replace(/w/g,'v').replace(/[^a-z0-9]/g,'').replace(/(.)\1+/g,'$1');}
function skeleton(s){return norm(s).replace(/[aeiou]/g,'').replace(/(.)\1+/g,'$1');}
function isEn(){
  try{var q=new URLSearchParams(location.search).get('lang');
    if(q==='en')return true; if(q==='si')return false;}catch(e){}
  try{return localStorage.getItem('wk-lang')==='en';}catch(e){return false;}
}
var css=document.createElement('style');
css.textContent='.wk-ps{position:relative;margin:0 0 8px}.wk-ps-row{display:flex;gap:6px}.wk-ps input{flex:1;min-width:0;min-height:48px;font-size:16px;padding:10px 12px;border:1.5px solid #cfc0f0;border-radius:12px;background:#fff;color:#111;box-sizing:border-box}.wk-ps-clear{min-width:48px;min-height:48px;border:1.5px solid #cfc0f0;border-radius:12px;background:#f7f3ff;color:#333;font-size:18px;cursor:pointer}.wk-ps-list{margin-top:6px;border:1.5px solid #cfc0f0;border-radius:12px;background:#fff;max-height:320px;overflow:auto;display:none}.wk-ps-list button{display:block;width:100%;text-align:left;min-height:48px;padding:10px 12px;border:0;border-bottom:1px solid #eee;background:#fff;color:#111;font-size:15px;cursor:pointer}.wk-ps-list button:last-child{border-bottom:0}.wk-ps-sub{display:block;font-size:12.5px;color:#666;margin-top:2px}.wk-ps-none{padding:12px;color:#555;font-size:14px}.wk-ps-credit{display:none;font-size:11.5px;color:#888;margin-top:4px}.wk-ps-geo{display:none;width:100%;min-height:48px;margin-top:6px;border:1.5px solid #cfc0f0;border-radius:12px;background:#f7f3ff;color:#333;font-size:15px;cursor:pointer}';
document.head.appendChild(css);
var REGISTRY=[];
var API_CACHE={};
function selHidden(sel){
  var el=sel;
  while(el&&el!==document.body){
    /* the select itself is hidden by us in English (type-only) — that must
       not hide the search box; a hidden ANCESTOR (home-birth panel) must */
    if(el.style&&el.style.display==='none'&&!(el===sel&&sel.dataset.wkCityHidden))return true;
    el=el.parentElement;
  }
  return false;
}
function syncVisibility(){
  REGISTRY.forEach(function(r){
    var hide=selHidden(r.sel);
    var want=hide?'none':'';
    if(r.wrap.style.display!==want)r.wrap.style.display=want;
    if(hide)r.list.style.display='none';
  });
}
var syncQueued=false;
function queueSync(){
  if(syncQueued)return;syncQueued=true;
  requestAnimationFrame(function(){syncQueued=false;syncVisibility();});
}
/* ---- picked-city entry handling ---- */
function placesArray(sel){
  if(sel.id==='f-place'){ try{return (typeof PLACES!=='undefined'&&Array.isArray(PLACES))?PLACES:null;}catch(e){return null;} }
  try{return (typeof HOSPITALS!=='undefined'&&Array.isArray(HOSPITALS))?HOSPITALS:null;}catch(e){return null;}
}
function entryCoords(sel,idx){
  var arr=placesArray(sel); if(!arr||!arr[idx])return null;
  var e=arr[idx];
  return sel.id==='f-place'?{lat:e[2],lon:e[3],tz:e[4],code:null}:{lat:e[3],lon:e[4],tz:e[5],code:e[1]};
}
function cityLabel(c){
  var region=(c.admin1&&norm(c.admin1)!==norm(c.name))?c.admin1+', '+c.country:c.country;
  return '🌍 '+c.name+' — '+region;
}
function ensureCityEntry(sel,c){
  var arr=placesArray(sel); if(!arr)return -1;
  var label=cityLabel(c),i,e,co;
  for(i=0;i<arr.length;i++){
    e=arr[i]; co=entryCoords(sel,i);
    if(!co||typeof co.lat!=='number')continue;
    var isWorld=sel.id==='f-place'?(String(e[0]).indexOf('🌍')===0):(e[1]==='WORLD');
    if(isWorld&&Math.abs(co.lat-c.lat)<0.02&&Math.abs(co.lon-c.lon)<0.02&&co.tz===c.tz)return i;
    if(e[0]===label)return i;
  }
  if(sel.id==='f-place')arr.push([label,label,c.lat,c.lon,c.tz]);
  else arr.push([label,'WORLD','World / ලෝකය',c.lat,c.lon,c.tz]);
  return arr.length-1;
}
function optionValue(sel,idx){return sel.id==='tk-place'?('h'+idx):String(idx);}
function ensureOption(sel,idx){
  var arr=placesArray(sel),val=optionValue(sel,idx),i;
  for(i=0;i<sel.options.length;i++)if(sel.options[i].value===val)return sel.options[i];
  var o=document.createElement('option');o.value=val;o.textContent=arr[idx][0];
  var groups=sel.querySelectorAll('optgroup'),placed=false;
  for(i=0;i<groups.length;i++){
    if(groups[i].label.indexOf('World')>-1){groups[i].appendChild(o);placed=true;break;}
  }
  if(!placed)sel.appendChild(o);
  return o;
}
function saveCity(sel,c){try{sessionStorage.setItem('wk-city-'+sel.id,JSON.stringify(c));}catch(e){}}
function savedCity(sel){
  try{var c=JSON.parse(sessionStorage.getItem('wk-city-'+sel.id)||'null');
    if(c&&c.name&&isFinite(c.lat)&&isFinite(c.lon)&&c.tz)return c;}catch(e){}
  return null;
}
function clearSaved(sel){try{sessionStorage.removeItem('wk-city-'+sel.id);}catch(e){}}
function restoreSaved(r){
  var c=savedCity(r.sel); if(!c)return;
  var idx=ensureCityEntry(r.sel,c); if(idx<0)return;
  var o=ensureOption(r.sel,idx);
  /* tatkala keeps "my current location" as the default — never auto-pick */
  if(r.sel.id==='tk-place')return;
  var urlHasPlace=false;
  try{var q=new URLSearchParams(location.search);urlHasPlace=!!(q.get('p')||q.get('la'));}catch(e){}
  if(r.sel.value===''||(r.sel.id==='f-place'&&!urlHasPlace)){
    r.sel.value=o.value;r.inp.value=o.textContent;r.selectedLabel=o.textContent;
  }
}
/* ---- Open-Meteo geocoding (free, no key, GeoNames data) ---- */
function validCity(d){
  if(!d||typeof d.name!=='string'||typeof d.country!=='string')return null;
  var lat=Number(d.latitude),lon=Number(d.longitude),tz=String(d.timezone||'');
  if(!isFinite(lat)||!isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return null;
  if(!tz||tz.length>60)return null;
  try{new Intl.DateTimeFormat('en-US',{timeZone:tz});}catch(e){return null;}
  return {name:d.name.slice(0,80),country:d.country.slice(0,80),
    admin1:typeof d.admin1==='string'?d.admin1.slice(0,80):'',
    lat:lat,lon:lon,tz:tz,pop:Number(d.population)||0};
}
function fetchCities(q,signal){
  var key=q.toLowerCase();
  if(API_CACHE[key])return Promise.resolve(API_CACHE[key]);
  var url='https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(q)+'&count=8&language=en&format=json';
  return fetch(url,signal?{signal:signal}:undefined).then(function(res){
    if(!res.ok)throw new Error('geocoding '+res.status);
    return res.json();
  }).then(function(d){
    var out=((d&&d.results)||[]).map(validCity).filter(Boolean);
    API_CACHE[key]=out;
    return out;
  });
}
function enhance(sel){
  if(!sel||sel.dataset.wkPs)return;
  if(sel.style.display==='none'&&sel.id==='f-place')return; /* index hidden f-place */
  sel.dataset.wkPs='1';
  var wrap=document.createElement('div');wrap.className='wk-ps';
  var row=document.createElement('div');row.className='wk-ps-row';
  var inp=document.createElement('input');inp.type='text';inp.inputMode='search';inp.autocomplete='off';
  inp.placeholder='රෝහල / නගරය ලියන්න… / Type hospital or city…';
  inp.setAttribute('aria-label','රෝහල හෝ නගරය ලියා සොයන්න / Search hospital or city');
  var clr=document.createElement('button');clr.type='button';clr.className='wk-ps-clear';clr.textContent='✕';clr.setAttribute('aria-label','Clear');
  var list=document.createElement('div');list.className='wk-ps-list';
  var credit=document.createElement('div');credit.className='wk-ps-credit';
  credit.textContent='Type any city in the world — city search by Open-Meteo · GeoNames';
  var geoBtn=null;
  row.appendChild(inp);row.appendChild(clr);wrap.appendChild(row);wrap.appendChild(list);wrap.appendChild(credit);
  if(sel.id==='tk-place'){
    geoBtn=document.createElement('button');geoBtn.type='button';geoBtn.className='wk-ps-geo';
    geoBtn.textContent='📍 My current location';
    wrap.appendChild(geoBtn);
  }
  sel.parentNode.insertBefore(wrap,sel);
  var r={sel:sel,wrap:wrap,list:list,inp:inp,credit:credit,geoBtn:geoBtn,
    en:isEn(),selectedLabel:'',timer:null,abort:null,seq:0};
  function options(){return Array.prototype.slice.call(sel.options).filter(function(o){return o.value!==''&&o.value!=='geo';});}
  function localHits(q,limit){
    var nq=norm(q),sq=skeleton(q);
    return options().filter(function(o){
      if(r.en){
        var idx=sel.id==='tk-place'?parseInt(String(o.value).slice(1),10):Number(o.value);
        var co=isFinite(idx)?entryCoords(sel,idx):null;
        if(co&&co.code==='HOME')return false; /* no home-birth in English */
      }
      var t=o.textContent;return norm(t).indexOf(nq)>-1||(sq.length>=3&&skeleton(t).indexOf(sq)>-1);
    }).slice(0,limit);
  }
  function pickOption(o){
    sel.value=o.value;inp.value=o.textContent;r.selectedLabel=o.textContent;list.style.display='none';
    sel.dispatchEvent(new Event('change',{bubbles:true}));
    sel.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function pickCity(c){
    var idx=ensureCityEntry(sel,c); if(idx<0)return;
    var o=ensureOption(sel,idx);
    saveCity(sel,c);
    pickOption(o);
  }
  function resultButton(main,sub,onPick){
    var b=document.createElement('button');b.type='button';
    var s=document.createElement('span');s.textContent=main;b.appendChild(s);
    if(sub){var sm=document.createElement('span');sm.className='wk-ps-sub';sm.textContent=sub;b.appendChild(sm);}
    b.addEventListener('click',onPick);
    return b;
  }
  function statusRow(text){
    var d=document.createElement('div');d.className='wk-ps-none';d.textContent=text;return d;
  }
  function renderLocal(q){
    list.innerHTML='';
    var hits=localHits(q,r.en?8:30);
    if(!r.en){
      if(!hits.length){list.appendChild(statusRow('ගැළපෙන ස්ථානයක් නැත. නම නැවත බලන්න. / No matching place.'));list.style.display='block';return;}
      hits.forEach(function(o){list.appendChild(resultButton(o.textContent,'',function(){pickOption(o);}));});
      list.style.display='block';return;
    }
    hits.forEach(function(o){list.appendChild(resultButton(o.textContent,'',function(){pickOption(o);}));});
    list.appendChild(statusRow('Searching cities…'));
    list.style.display='block';
  }
  function renderMerged(q,cities,failed){
    list.innerHTML='';
    var seen={},shown=0;
    cities.forEach(function(c){
      var key=norm(c.name)+'|'+norm(c.country);
      if(seen[key])return;seen[key]=1;shown++;
      var sub=((c.admin1&&norm(c.admin1)!==norm(c.name))?c.admin1+', ':'')+c.country+' · '+c.tz;
      list.appendChild(resultButton(cityLabel(c),sub,function(){pickCity(c);}));
    });
    localHits(q,8).forEach(function(o){
      var t=o.textContent.replace(/^🌍\s*/,'');
      var parts=t.split(' — ');
      var key=norm(parts[0])+'|'+norm(parts[1]||'');
      if(seen[key])return;seen[key]=1;shown++;
      list.appendChild(resultButton(o.textContent,'',function(){pickOption(o);}));
    });
    if(failed){
      list.appendChild(statusRow(shown?
        'City search needs internet — showing saved places only.':
        'Could not search cities. Check your internet connection and try again.'));
    }else if(!shown){
      list.appendChild(statusRow('No matching city. Check the spelling, or try the nearest bigger town.'));
    }
    list.style.display='block';
  }
  function render(){
    var q=inp.value.trim();
    if(q.length<2||inp.value===r.selectedLabel){list.style.display='none';return;}
    renderLocal(q);
    if(!r.en)return;
    var seq=++r.seq;
    clearTimeout(r.timer);
    r.timer=setTimeout(function(){
      if(r.abort){try{r.abort.abort();}catch(e){}}
      r.abort=(typeof AbortController!=='undefined')?new AbortController():null;
      fetchCities(q,r.abort?r.abort.signal:null).then(function(cities){
        if(seq!==r.seq||inp.value.trim()!==q)return;
        renderMerged(q,cities,false);
      }).catch(function(err){
        if(err&&err.name==='AbortError')return;
        if(seq!==r.seq||inp.value.trim()!==q)return;
        renderMerged(q,[],true);
      });
    },350);
  }
  inp.addEventListener('input',function(){
    if(r.selectedLabel&&inp.value!==r.selectedLabel){
      /* edited after picking: the old selection no longer matches the text */
      r.selectedLabel='';clearSaved(sel);
      if(sel.id==='tk-place'){sel.value='geo';try{window.TK_LAST_PLACE='geo';}catch(e){}}
      else sel.value='';
    }
    render();
  });
  inp.addEventListener('focus',render);
  inp.addEventListener('keydown',function(e){
    if(e.key==='Enter'){var b=list.querySelector('button');if(b&&list.style.display!=='none'){e.preventDefault();b.click();}}
    if(e.key==='Escape')list.style.display='none';
  });
  clr.addEventListener('click',function(){
    inp.value='';r.selectedLabel='';clearSaved(sel);list.style.display='none';
    if(sel.id==='tk-place'){sel.value='geo';try{window.TK_LAST_PLACE='geo';}catch(e){}}
    else{sel.value='';sel.dispatchEvent(new Event('change',{bubbles:true}));}
    inp.focus();
  });
  if(geoBtn)geoBtn.addEventListener('click',function(){
    inp.value='';r.selectedLabel='';list.style.display='none';
    sel.value='geo';
    sel.dispatchEvent(new Event('change',{bubbles:true}));
  });
  sel.addEventListener('change',function(){
    var o=sel.options[sel.selectedIndex];
    if(o&&o.value!==''&&o.value!=='geo'&&document.activeElement!==inp){inp.value=o.textContent;r.selectedLabel=o.textContent;}
    if(!o||o.value===''||o.value==='geo'){if(document.activeElement!==inp){inp.value='';r.selectedLabel='';}}
  });
  document.addEventListener('click',function(e){
    if(!wrap.contains(e.target))list.style.display='none';
  });
  r.applyLang=function(en){
    r.en=en;
    inp.placeholder=en?'Type any city in the world…':'රෝහල / නගරය ලියන්න… / Type hospital or city…';
    inp.setAttribute('aria-label',en?'Type any city in the world':'රෝහල හෝ නගරය ලියා සොයන්න / Search hospital or city');
    credit.style.display=en?'block':'none';
    if(geoBtn)geoBtn.style.display=en?'block':'none';
    if(en){
      sel.dataset.wkCityHidden='1';sel.style.display='none';
      restoreSaved(r);
      /* reading form defaults to a Sri Lanka place — in English type-only
         mode start empty instead of prefilled, unless a city was saved */
      if(sel.id==='f-place'&&!savedCity(sel)){
        var _has=false; try{var _q=new URLSearchParams(location.search);_has=!!(_q.get('p')||_q.get('la'));}catch(e){}
        if(!_has&&sel.value==='8'){sel.value='';inp.value='';r.selectedLabel='';}
      }
      if(inp.value!==r.selectedLabel)inp.value=r.selectedLabel;
    }else{
      delete sel.dataset.wkCityHidden;
      if(sel.style.display==='none')sel.style.display='';
      var o=sel.options[sel.selectedIndex];
      if(!o||o.value===''||o.value==='geo'||o.textContent.indexOf('🌍')===0){
        if(o&&o.textContent.indexOf('🌍')===0)sel.value=(sel.id==='tk-place'?'geo':'');
        inp.value='';r.selectedLabel='';
      }else{inp.value=o.textContent;r.selectedLabel=o.textContent;}
    }
    list.style.display='none';
    syncVisibility();
  };
  REGISTRY.push(r);
  /* reflect a pre-selected place (restore scripts) in the type box */
  var cur=sel.options[sel.selectedIndex];
  if(cur&&cur.value!==''&&cur.value!=='geo'&&!inp.value){inp.value=cur.textContent;r.selectedLabel=cur.textContent;}
  r.applyLang(r.en);
  syncVisibility();
}
function init(){
  IDS.forEach(function(id){enhance(document.getElementById(id));});
  /* Hospital search follows its select: home-birth mode hides the select
     (chart/tools) or its panel (index), so the search box hides too, and
     returns in hospital mode. */
  new MutationObserver(queueSync).observe(document.body,{attributes:true,attributeFilter:['style','class'],subtree:true});
  var bEn=document.getElementById('lb-en'),bSi=document.getElementById('lb-si');
  if(bEn)bEn.addEventListener('click',function(){REGISTRY.forEach(function(r){r.applyLang(true);});});
  if(bSi)bSi.addEventListener('click',function(){REGISTRY.forEach(function(r){r.applyLang(false);});});
  syncVisibility();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
