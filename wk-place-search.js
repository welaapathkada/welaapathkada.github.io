/* Welapathkada place search — type to filter birth-place dropdowns (staging 2026-12-13) */
(function(){
"use strict";
var IDS=['f-hosp','bc-place','d60-place','calc-place','stars-place','rect-place','houses-place','f-place'];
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
var css=document.createElement('style');
css.textContent='.wk-ps{position:relative;margin:0 0 8px}.wk-ps-row{display:flex;gap:6px}.wk-ps input{flex:1;min-width:0;min-height:48px;font-size:16px;padding:10px 12px;border:1.5px solid #cfc0f0;border-radius:12px;background:#fff;color:#111;box-sizing:border-box}.wk-ps-clear{min-width:48px;min-height:48px;border:1.5px solid #cfc0f0;border-radius:12px;background:#f7f3ff;color:#333;font-size:18px;cursor:pointer}.wk-ps-list{margin-top:6px;border:1.5px solid #cfc0f0;border-radius:12px;background:#fff;max-height:264px;overflow:auto;display:none}.wk-ps-list button{display:block;width:100%;text-align:left;min-height:48px;padding:10px 12px;border:0;border-bottom:1px solid #eee;background:#fff;color:#111;font-size:15px;cursor:pointer}.wk-ps-list button:last-child{border-bottom:0}.wk-ps-none{padding:12px;color:#555;font-size:14px}';
document.head.appendChild(css);
var REGISTRY=[];
function selHidden(sel){
  var el=sel;
  while(el&&el!==document.body){
    if(el.style&&el.style.display==='none')return true;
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
function enhance(sel){
  if(!sel||sel.dataset.wkPs||sel.style.display==='none')return;
  sel.dataset.wkPs='1';
  var wrap=document.createElement('div');wrap.className='wk-ps';
  var row=document.createElement('div');row.className='wk-ps-row';
  var inp=document.createElement('input');inp.type='text';inp.inputMode='search';inp.autocomplete='off';
  inp.placeholder='රෝහල / නගරය ලියන්න… / Type hospital or city…';
  inp.setAttribute('aria-label','රෝහල හෝ නගරය ලියා සොයන්න / Search hospital or city');
  var clr=document.createElement('button');clr.type='button';clr.className='wk-ps-clear';clr.textContent='✕';clr.setAttribute('aria-label','Clear');
  var list=document.createElement('div');list.className='wk-ps-list';
  row.appendChild(inp);row.appendChild(clr);wrap.appendChild(row);wrap.appendChild(list);
  sel.parentNode.insertBefore(wrap,sel);
  function options(){return Array.prototype.slice.call(sel.options).filter(function(o){return o.value!=='';});}
  function render(){
    var q=inp.value.trim();list.innerHTML='';
    if(q.length<2){list.style.display='none';return;}
    var nq=norm(q),sq=skeleton(q);
    var hits=options().filter(function(o){
      var t=o.textContent;return norm(t).indexOf(nq)>-1||(sq.length>=3&&skeleton(t).indexOf(sq)>-1);
    }).slice(0,30);
    if(!hits.length){list.innerHTML='<div class="wk-ps-none">ගැළපෙන ස්ථානයක් නැත. නම නැවත බලන්න. / No matching place.</div>';list.style.display='block';return;}
    hits.forEach(function(o){
      var b=document.createElement('button');b.type='button';b.textContent=o.textContent;
      b.addEventListener('click',function(){
        sel.value=o.value;inp.value=o.textContent;list.style.display='none';
        sel.dispatchEvent(new Event('change',{bubbles:true}));
        sel.dispatchEvent(new Event('input',{bubbles:true}));
      });
      list.appendChild(b);
    });
    list.style.display='block';
  }
  inp.addEventListener('input',render);
  inp.addEventListener('focus',render);
  clr.addEventListener('click',function(){inp.value='';sel.value='';list.style.display='none';sel.dispatchEvent(new Event('change',{bubbles:true}));inp.focus();});
  sel.addEventListener('change',function(){
    var o=sel.options[sel.selectedIndex];
    if(o&&o.value!==''&&document.activeElement!==inp)inp.value=o.textContent;
    if(!o||o.value==='')inp.value='';
  });
  REGISTRY.push({sel:sel,wrap:wrap,list:list});
  syncVisibility();
}
function init(){
  IDS.forEach(function(id){enhance(document.getElementById(id));});
  /* Hospital search follows its select: home-birth mode hides the select
     (chart/tools) or its panel (index), so the search box hides too, and
     returns in hospital mode. */
  new MutationObserver(queueSync).observe(document.body,{attributes:true,attributeFilter:['style','class'],subtree:true});
  syncVisibility();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
