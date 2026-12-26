/* Welapathkada professional review system (2026-12-13).
   Supabase REST (no SDK), publishable key only — never a secret key.
   Mounts: <div data-wk-reviews="display|form|manage"></div>
   Backend: reviews-system.sql (wk_reviews + wk_review_helpful + wk_admins, RLS). */
(function(){
'use strict';
var SB='https://wnmpwgtxhelhmmjdmtyl.supabase.co',
    KEY='sb_publishable_rTQKUOU5Apze560o0uZEaQ_OeNQs2MX',
    PAGE=6;
var EN=false;try{EN=(new URLSearchParams(location.search).get('lang')==='en')||localStorage.getItem('wk-lang')==='en';}catch(e){}
function dict(en){return en?{readers:'What our readers say',loading:'Loading…',emptyFirst:'No reviews yet.<br>Read your reading and be the first to share your experience.',basedOn:function(n){return 'Based on '+n+' review'+(n===1?'':'s');},verified:'✓ Verified reading',helpful:function(n){return 'Helpful ('+n+')';},newest:'Newest',top:'Highest rated',more:'See more reviews',empty:'No reviews yet.',loadErr:'Reviews could not be loaded.',retry:'Try again',yourExp:'Your experience',signinToPost:'Sign in to share your experience.',yourRating:'Your rating',writeReview:'Write your review',placeholder:'Your thoughts on your reading…',postedAs:'Posted under your name: ',post:'Post review',update:'Update review',already:'You have already reviewed this reading. You can change it here.',chooseStars:'Please choose a star rating.',writePlease:'Please write your review.',noName:'Your account has no name. Set your account name so the review can be posted under it.',posting:'Posting…',thanks:'Thank you! Your review has been posted.',alreadyErr:'You have already reviewed this reading.',postErr:'Your review could not be posted. Please try again.',manage:'Manage reviews',myReviews:'My reviews',noReviewsYet:'No reviews yet.',hiddenTag:'(hidden)',showAgain:'Show again',hide:'Hide',del:'Delete',delConfirm:'Delete this review?'}
:{readers:'අපගේ පාඨකයන්ගේ අදහස්',loading:'පූරණය වෙමින් පවතී…',emptyFirst:'තවමත් අදහස් කිසිවක් නැත.<br>ඔබේ කියවීම බලා පළමු අදහස ඔබම පළ කරන්න.',basedOn:function(n){return 'අදහස් '+n+' ක් මත පදනම්ව';},verified:'✓ තහවුරු කළ කියවීමක්',helpful:function(n){return 'ප්‍රයෝජනවත් ('+n+')';},newest:'අලුත්ම අදහස්',top:'ඉහළම ඇගයීම්',more:'තවත් අදහස් බලන්න',empty:'තවමත් අදහස් කිසිවක් නැත.',loadErr:'අදහස් පූරණය කිරීමට නොහැකි විය.',retry:'නැවත උත්සාහ කරන්න',yourExp:'ඔබගේ අත්දැකීම',signinToPost:'ඔබගේ අදහස පළ කිරීමට පිවිසෙන්න.',yourRating:'ඔබගේ Rating එක',writeReview:'ඔබගේ අදහස ලියන්න',placeholder:'ඔබගේ කියවීම ගැන අදහස…',postedAs:'ඔබගේ නමින් පළ වේ: ',post:'Review එක පළ කරන්න',update:'Review එක යාවත්කාලීන කරන්න',already:'ඔබ මෙම කියවීම සඳහා දැනටමත් අදහසක් පළ කර ඇත. එය මෙතැනින් වෙනස් කළ හැකිය.',chooseStars:'කරුණාකර තරු ඇගයීමක් තෝරන්න.',writePlease:'කරුණාකර ඔබගේ අදහස ලියන්න.',noName:'ඔබගේ ගිණුමේ නමක් නැත. අදහස නමින් පළ කිරීමට ගිණුමේ නම සකසන්න.',posting:'පළ වෙමින් පවතී…',thanks:'ස්තූතියි! ඔබගේ අදහස පළ විය.',alreadyErr:'ඔබ මෙම කියවීම සඳහා දැනටමත් අදහසක් පළ කර ඇත.',postErr:'අදහස පළ කිරීමට නොහැකි විය. නැවත උත්සාහ කරන්න.',manage:'අදහස් කළමනාකරණය / Manage reviews',myReviews:'මගේ අදහස් / My reviews',noReviewsYet:'තවමත් අදහස් නැත.',hiddenTag:'(සඟවා ඇත)',showAgain:'නැවත පෙන්වන්න',hide:'සඟවන්න',del:'මකන්න',delConfirm:'මෙම අදහස මකා දමන්නද?'};}
var T=dict(EN);
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function session(){try{var s=JSON.parse(localStorage.getItem('wk-auth')||'null');if(!s||!s.access_token)return null;if(s.expires_at&&Date.now()>s.expires_at*1000-30000)return null;return s;}catch(e){return null;}}
function headers(json,prefer){var s=session(),h={'apikey':KEY,'Authorization':'Bearer '+(s?s.access_token:KEY)};if(json)h['Content-Type']='application/json';if(prefer)h['Prefer']=prefer;return h;}
function api(path,opts){opts=opts||{};opts.headers=headers(!!opts.body,opts.prefer);return fetch(SB+'/rest/v1/'+path,opts).then(function(r){
  return r.text().then(function(t){var d=null;try{d=t?JSON.parse(t):null;}catch(e){}
    if(!r.ok){var err=new Error((d&&(d.message||d.hint))||('HTTP '+r.status));err.status=r.status;err.data=d;throw err;}
    return d;});});}
function me(){var s=session();if(!s)return Promise.resolve(null);
  return fetch(SB+'/auth/v1/user',{headers:{'apikey':KEY,'Authorization':'Bearer '+s.access_token}})
    .then(function(r){return r.ok?r.json():null;}).catch(function(){return null;});}
function stars(n,cls){var h='<span class="wkr-stars '+(cls||'')+'" aria-label="'+n+' / 5">';for(var i=1;i<=5;i++)h+='<span class="'+(i<=n?'on':'')+'">★</span>';return h+'</span>';}
function fmtDate(iso){try{return new Date(iso).toLocaleDateString(EN?'en-GB':'si-LK',{year:'numeric',month:'long',day:'numeric'});}catch(e){return '';}}
function sessionKey(){var q=location.search||'home';
  if(window.crypto&&crypto.subtle&&crypto.subtle.digest){
    return crypto.subtle.digest('SHA-256',new TextEncoder().encode(q)).then(function(b){
      return Array.prototype.map.call(new Uint8Array(b),function(x){return('0'+x.toString(16)).slice(-2);}).join('');});
  }
  var h=0;for(var i=0;i<q.length;i++)h=((h<<5)-h+q.charCodeAt(i))|0;return Promise.resolve('h'+(h>>>0).toString(16));}

function accountName(u,s){
  var m=(u&&u.user_metadata)||{};
  var n=(s&&s.name)||m.full_name||m.name||m.display_name||'';
  return String(n).trim();
}
function reviewName(r){
  var n=String((r&&r.display_name)||'').trim();
  return (n&&n.toLowerCase()!=='anonymous')?n:'';
}
/* Name-only policy (2026-12-13): old anonymous reviews are never shown —
   filtered in the query and again here. DB rows are left untouched. */
function namedOnly(rows){return (rows||[]).filter(function(r){return !r.anonymous&&reviewName(r);});}

var CSS=''
+'.wkr{--navy:#14213d;--gold:#b8860b;--gold2:#d4af37;--mut:#5b6478;font-family:"Noto Sans Sinhala",sans-serif;color:var(--navy);max-width:860px;margin:34px auto;padding:0 4px}'
+'.wkr *{box-sizing:border-box}'
+'.wkr-card{background:#fff;border:1px solid #f0e6cf;border-radius:20px;box-shadow:0 10px 34px rgba(20,33,61,.08);padding:26px 24px;margin:0 0 18px;animation:wkrIn .45s ease both}'
+'@keyframes wkrIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'
+'.wkr h2{font-family:"Noto Serif Sinhala",serif;font-size:26px;margin:0 0 4px;text-align:center}'
+'.wkr .wkr-sub{text-align:center;color:var(--mut);margin:0 0 18px;font-size:14px}'
+'.wkr-rule{width:64px;height:3px;border-radius:3px;background:linear-gradient(90deg,var(--gold),var(--gold2));margin:10px auto 18px}'
+'.wkr-sum{display:flex;gap:26px;align-items:center;justify-content:center;flex-wrap:wrap}'
+'.wkr-avg{font-size:52px;font-weight:800;line-height:1;color:var(--navy)}'
+'.wkr-stars{color:#ddd6c2;font-size:17px;letter-spacing:2px}.wkr-stars .on{color:var(--gold2)}'
+'.wkr-stars.big{font-size:24px}'
+'.wkr-dist{min-width:210px;flex:1;max-width:320px}'
+'.wkr-drow{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--mut);margin:3px 0}'
+'.wkr-bar{flex:1;height:8px;background:#f3ecd9;border-radius:6px;overflow:hidden}'
+'.wkr-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--gold),var(--gold2));border-radius:6px;transition:width .6s ease}'
+'.wkr-sort{display:flex;gap:8px;justify-content:center;margin:16px 0 4px;flex-wrap:wrap}'
+'.wkr-chip{border:1px solid #e7dcc0;background:#fff;color:var(--navy);border-radius:999px;padding:8px 18px;font:inherit;font-size:14px;cursor:pointer;min-height:40px;transition:all .2s}'
+'.wkr-chip.on{background:var(--navy);color:#fff;border-color:var(--navy)}'
+'.wkr-item{background:#fff;border:1px solid #f0e6cf;border-radius:18px;box-shadow:0 6px 22px rgba(20,33,61,.06);padding:18px 20px;margin:0 0 14px;animation:wkrIn .4s ease both}'
+'.wkr-head{display:flex;align-items:center;gap:12px}'
+'.wkr-ava{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,var(--navy),#2b3f6b);color:#f3d27a;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:17px;flex:none}'
+'.wkr-name{font-weight:700;font-size:15px}'
+'.wkr-badge{display:inline-block;background:#f7efda;color:var(--gold);border:1px solid #ecd9a8;font-size:11px;font-weight:700;border-radius:999px;padding:2px 9px;margin-left:6px;vertical-align:2px}'
+'.wkr-date{color:var(--mut);font-size:12.5px}'
+'.wkr-body{margin:10px 0 6px;line-height:1.85;font-size:15px;white-space:pre-wrap;word-break:break-word}'
+'.wkr-help{border:1px solid #e7dcc0;background:#fff;border-radius:999px;padding:7px 16px;font:inherit;font-size:13.5px;cursor:pointer;color:var(--navy);min-height:38px;transition:all .2s}'
+'.wkr-help.on{background:#f7efda;border-color:var(--gold2);color:var(--gold);font-weight:700}'
+'.wkr-more{display:block;margin:6px auto 0;border:1px solid var(--gold2);background:#fff;color:var(--gold);font:inherit;font-weight:700;border-radius:999px;padding:11px 34px;cursor:pointer;min-height:46px}'
+'.wkr-more:disabled{opacity:.5}'
+'.wkr-empty,.wkr-err,.wkr-load{text-align:center;color:var(--mut);padding:22px 10px;line-height:1.8}'
+'.wkr-err{color:#a33}.wkr-retry{margin-top:8px}'
+'.wkr label{display:block;font-weight:700;margin:16px 0 7px;font-size:15px}'
+'.wkr textarea{width:100%;border:1px solid #e7dcc0;border-radius:14px;padding:13px 15px;font:inherit;font-size:15px;line-height:1.7;resize:vertical;min-height:96px;background:#fffdf7;color:var(--navy)}'
+'.wkr textarea:focus{outline:2px solid var(--gold2);outline-offset:1px}'
+'.wkr-pick{display:flex;gap:4px}'
+'.wkr-pick button{background:none;border:0;font-size:36px;line-height:1;color:#ddd6c2;cursor:pointer;padding:4px 3px;min-width:44px;min-height:48px;transition:transform .15s,color .15s}'
+'.wkr-pick button.on{color:var(--gold2)}.wkr-pick button:hover{transform:scale(1.15)}'
+'.wkr-byname{margin-top:16px;color:var(--mut);font-size:14px;line-height:1.7}'
+'.wkr-byname b{color:var(--navy)}'
+'.wkr-submit{display:block;width:100%;margin-top:20px;background:linear-gradient(135deg,var(--navy),#22345c);color:#f3d27a;border:0;border-radius:14px;padding:15px;font:inherit;font-size:16px;font-weight:800;cursor:pointer;min-height:52px;transition:opacity .2s}'
+'.wkr-submit:disabled{opacity:.55}'
+'.wkr-msg{border-radius:12px;padding:12px 16px;margin-top:14px;line-height:1.7;font-size:14.5px;display:none}'
+'.wkr-msg.ok{display:block;background:#eef7ee;color:#256b2e;border:1px solid #bfe0c2}'
+'.wkr-msg.bad{display:block;background:#fdf0f0;color:#933;border:1px solid #f0c9c9}'
+'.wkr-signin{text-align:center;line-height:1.9;color:var(--mut)}'
+'.wkr-signin a{display:inline-block;margin-top:8px;background:var(--navy);color:#fff;text-decoration:none;border-radius:999px;padding:11px 30px;font-weight:700}'
+'.wkr-admin-btn{border:1px solid #e7dcc0;background:#fff;border-radius:999px;padding:7px 15px;font:inherit;font-size:13px;cursor:pointer;margin-right:6px;min-height:38px}'
+'.wkr-hidden-tag{color:#a33;font-weight:700;font-size:12px}'
+'@media(max-width:560px){.wkr-card{padding:20px 16px}.wkr-avg{font-size:42px}}'
+'@media(prefers-reduced-motion:reduce){.wkr-card,.wkr-item{animation:none}}';

function injectCSS(){if(document.getElementById('wkr-css'))return;var s=document.createElement('style');s.id='wkr-css';s.textContent=CSS;document.head.appendChild(s);}

/* ---------- display ---------- */
function mountDisplay(el){
  el.className='wkr';
  el.innerHTML='<div class="wkr-card"><h2>'+T.readers+'</h2><div class="wkr-rule"></div>'
    +'<div class="wkr-load">'+T.loading+'</div></div>';
  var sort='new',offset=0,total=0,shown=0,gen=0,myHelp={},user=null;
  var myMount=(el._wkrMount=(el._wkrMount||0)+1);
  function summaryHTML(rows){
    if(!rows.length)return '<p class="wkr-empty">'+T.emptyFirst+'</p>';
    var sum=0,dist=[0,0,0,0,0,0];
    rows.forEach(function(r){sum+=r.rating;dist[r.rating]++;});
    var avg=(sum/rows.length),h='<div class="wkr-sum"><div style="text-align:center"><div class="wkr-avg">'+avg.toFixed(1)+'</div>'
      +stars(Math.round(avg),'big')+'<div class="wkr-date">'+T.basedOn(rows.length)+'</div></div><div class="wkr-dist">';
    for(var i=5;i>=1;i--){var pc=Math.round(dist[i]/rows.length*100);
      h+='<div class="wkr-drow"><span>'+i+' ★</span><span class="wkr-bar"><i style="width:'+pc+'%"></i></span><span>'+dist[i]+'</span></div>';}
    return h+'</div></div>';
  }
  function itemHTML(r){
    var name=reviewName(r);
    return '<article class="wkr-item"><div class="wkr-head"><div class="wkr-ava">'+esc(name.charAt(0).toUpperCase())+'</div>'
      +'<div><div class="wkr-name">'+esc(name)
      +(r.verified?'<span class="wkr-badge">'+T.verified+'</span>':'')
      +'</div><div>'+stars(r.rating)+' <span class="wkr-date">'+esc(fmtDate(r.created_at))+'</span></div></div></div>'
      +'<p class="wkr-body">'+esc(r.body)+'</p>'
      +'<button type="button" class="wkr-help'+(myHelp[r.id]?' on':'')+'" data-help="'+r.id+'">'+T.helpful(r.helpful_count||0)+'</button></article>';
  }
  function renderShell(sumHTML){
    el.innerHTML='<div class="wkr-card"><h2>'+T.readers+'</h2><div class="wkr-rule"></div>'+sumHTML
      +'<div class="wkr-sort"><button type="button" class="wkr-chip'+(sort==='new'?' on':'')+'" data-sort="new">'+T.newest+'</button>'
      +'<button type="button" class="wkr-chip'+(sort==='top'?' on':'')+'" data-sort="top">'+T.top+'</button></div></div>'
      +'<div class="wkr-list"></div><button type="button" class="wkr-more" style="display:none">'+T.more+'</button>';
    el.querySelectorAll('[data-sort]').forEach(function(b){b.addEventListener('click',function(){
      if(sort===b.dataset.sort)return;sort=b.dataset.sort;offset=0;load(true);});});
    el.querySelector('.wkr-more').addEventListener('click',function(){load(false);});
  }
  function load(reset){
    var myGen=++gen;
    var list=el.querySelector('.wkr-list'),more=el.querySelector('.wkr-more');
    if(reset){shown=0;list.innerHTML='<div class="wkr-load">'+T.loading+'</div>';}
    more.disabled=true;
    var order=sort==='top'?'rating.desc,created_at.desc':'created_at.desc';
    api('wk_reviews?select=id,display_name,anonymous,rating,body,verified,helpful_count,created_at&hidden=eq.false&anonymous=eq.false&order='+order+'&limit='+PAGE+'&offset='+offset)
    .then(function(rows){
      if(myGen!==gen||myMount!==el._wkrMount)return; /* stale load (sort/language changed) */
      var raw=rows||[];rows=namedOnly(raw);
      if(reset)list.innerHTML=rows.length?'':'<p class="wkr-empty">'+T.empty+'</p>';
      rows.forEach(function(r){list.insertAdjacentHTML('beforeend',itemHTML(r));});
      /* offset walks the RAW server rows; advancing by the filtered count
         re-fetched the tail of the page and duplicated reviews */
      offset+=raw.length;shown+=rows.length;
      more.style.display=(raw.length===PAGE&&shown<total)?'block':'none';more.disabled=false;
      list.querySelectorAll('[data-help]').forEach(function(b){
        if(b.dataset.bound)return;b.dataset.bound='1';
        b.addEventListener('click',function(){toggleHelp(b);});});
    }).catch(function(){ if(myGen!==gen||myMount!==el._wkrMount)return; if(reset)list.innerHTML=errHTML(); more.disabled=false; bindRetry(); });
  }
  function errHTML(){return '<div class="wkr-err">'+T.loadErr+'<br><button type="button" class="wkr-chip wkr-retry">'+T.retry+'</button></div>';}
  function bindRetry(){var b=el.querySelector('.wkr-retry');if(b)b.addEventListener('click',function(){init();});}
  function toggleHelp(btn){
    if(!user){location.href='login.html?next='+encodeURIComponent(location.pathname.split('/').pop()+location.search);return;}
    var id=btn.dataset.help,on=!!myHelp[id];
    btn.disabled=true;
    var p=on?api('wk_review_helpful?review_id=eq.'+id+'&user_id=eq.'+user.id,{method:'DELETE'})
            :api('wk_review_helpful',{method:'POST',body:JSON.stringify({review_id:id,user_id:user.id})});
    p.then(function(){
      myHelp[id]=!on;btn.classList.toggle('on',!on);
      var m=btn.textContent.match(/\((\d+)\)/),n=m?parseInt(m[1],10):0;
      btn.textContent=T.helpful(n+(on?-1:1));btn.disabled=false;
    }).catch(function(){btn.disabled=false;});
  }
  function init(){
    me().then(function(u){user=u;
      var jobs=[api('wk_reviews?select=rating,anonymous,display_name&hidden=eq.false&anonymous=eq.false&limit=1000')];
      if(u)jobs.push(api('wk_review_helpful?select=review_id&user_id=eq.'+u.id).catch(function(){return[];}));
      return Promise.all(jobs).then(function(res){
        if(myMount!==el._wkrMount)return;
        (res[1]||[]).forEach(function(r){myHelp[r.review_id]=true;});
        res[0]=namedOnly(res[0]);
        total=res[0].length;renderShell(summaryHTML(res[0]));offset=0;load(true);
      });
    }).catch(function(){if(myMount!==el._wkrMount)return;el.innerHTML='<div class="wkr-card"><h2>'+T.readers+'</h2><div class="wkr-rule"></div>'+errHTML()+'</div>';bindRetry();});
  }
  init();
}

/* ---------- form (after horoscope viewed) ---------- */
function mountForm(el){
  el.className='wkr';
  el.innerHTML='<div class="wkr-card"><h2>'+T.yourExp+'</h2><div class="wkr-rule"></div><div class="wkr-load">'+T.loading+'</div></div>';
  me().then(function(u){
    if(!u){el.innerHTML='<div class="wkr-card"><h2>'+T.yourExp+'</h2><div class="wkr-rule"></div>'
      +'<div class="wkr-signin">'+T.signinToPost+'<br>'
      +'<a href="login.html?next='+encodeURIComponent('reading.html'+location.search)+'">Sign in</a></div></div>';return;}
    var s=session(),rating=0,existing=null,myName=accountName(u,s);
    el.innerHTML='<div class="wkr-card"><h2>'+T.yourExp+'</h2><div class="wkr-rule"></div>'
      +'<label>'+T.yourRating+'</label><div class="wkr-pick" role="radiogroup" aria-label="Rating">'
      +[1,2,3,4,5].map(function(i){return '<button type="button" data-r="'+i+'" aria-label="'+i+'">★</button>';}).join('')+'</div>'
      +'<label for="wkr-body">'+T.writeReview+'</label>'
      +'<textarea id="wkr-body" maxlength="1000" placeholder="'+T.placeholder+'"></textarea>'
      +'<p class="wkr-byname">'+T.postedAs+'<b>'+esc(myName||'—')+'</b></p>'
      +'<button type="button" class="wkr-submit">'+T.post+'</button>'
      +'<div class="wkr-msg" role="status"></div></div>';
    var pick=el.querySelector('.wkr-pick'),body=el.querySelector('#wkr-body'),
        btn=el.querySelector('.wkr-submit'),msg=el.querySelector('.wkr-msg');
    function paint(){pick.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',+b.dataset.r<=rating);});}
    var touched=false;
    pick.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){rating=+b.dataset.r;touched=true;paint();});});
    body.addEventListener('input',function(){touched=true;});
    /* Language-toggle remount (RULE #69): restore the draft the visitor
       was typing so switching සිං/En never eats a half-written review. */
    var hasDraft=typeof el.dataset.wkrDraft==='string'&&el.dataset.wkrDraft!=='';
    if(hasDraft){body.value=el.dataset.wkrDraft;rating=parseInt(el.dataset.wkrRating||'0',10)||0;paint();}
    function show(t,ok){msg.textContent=t;msg.className='wkr-msg '+(ok?'ok':'bad');}
    /* Submit must wait for this lookup: tapping Post before it lands
       POSTed a duplicate and errored instead of updating (2026-12-26). */
    var existingReady=sessionKey().then(function(key){
      return api('wk_reviews?select=id,rating,body,anonymous&user_id=eq.'+u.id+'&session_key=eq.'+key)
      .then(function(rows){if(rows&&rows[0]){existing=rows[0];
        if(!hasDraft&&!touched){rating=existing.rating;body.value=existing.body;paint();}
        if(!btn.disabled)btn.textContent=T.update;
        show(T.already,true);}});
    }).catch(function(){});
    btn.addEventListener('click',function(){
      if(!rating){show(T.chooseStars,false);return;}
      if(body.value.trim().length<3){show(T.writePlease,false);body.focus();return;}
      if(!myName){show(T.noName,false);return;}
      btn.disabled=true;btn.textContent=T.posting;
      existingReady.then(function(){return sessionKey();}).then(function(key){
        var row={rating:rating,body:body.value.trim(),anonymous:false,
                 display_name:myName};
        if(existing)return api('wk_reviews?id=eq.'+existing.id,{method:'PATCH',headers2:1,body:JSON.stringify(row)});
        row.user_id=u.id;row.session_key=key;
        return api('wk_reviews',{method:'POST',prefer:'return=representation',body:JSON.stringify(row)});
      }).then(function(rows){
        if(!existing&&rows&&rows[0]&&rows[0].id)existing={id:rows[0].id};
        show(T.thanks,true);
        btn.disabled=false;btn.textContent=T.update;
        document.querySelectorAll('[data-wk-reviews="display"]').forEach(function(d){mountDisplay(d);});
      }).catch(function(e){
        btn.disabled=false;btn.textContent=existing?T.update:T.post;
        if(e.status===409)show(T.alreadyErr,false);
        else show(T.postErr,false);
      });
    });
  });
}

/* ---------- manage (dashboard: own + admin) ---------- */
function mountManage(el){
  el.className='wkr';
  me().then(function(u){
    if(!u){el.innerHTML='';return;}
    api('wk_admins?select=user_id&user_id=eq.'+u.id).catch(function(){return[];}).then(function(adm){
      var isAdmin=adm&&adm.length>0;
      var q=isAdmin?'wk_reviews?select=id,display_name,anonymous,rating,body,verified,hidden,helpful_count,created_at&anonymous=eq.false&order=created_at.desc&limit=100'
                   :'wk_reviews?select=id,display_name,anonymous,rating,body,verified,hidden,helpful_count,created_at&anonymous=eq.false&user_id=eq.'+u.id+'&order=created_at.desc';
      api(q).then(function(rows){rows=namedOnly(rows);
        var h='<div class="wkr-card"><h2>'+(isAdmin?T.manage:T.myReviews)+'</h2><div class="wkr-rule"></div>';
        if(!rows.length)h+='<p class="wkr-empty">'+T.noReviewsYet+'</p>';
        el.innerHTML=h+'</div><div class="wkr-list"></div>';
        var list=el.querySelector('.wkr-list');
        rows.forEach(function(r){
          var name=reviewName(r);
          var d=document.createElement('article');d.className='wkr-item';
          d.innerHTML='<div class="wkr-head"><div class="wkr-ava">'+esc(name.charAt(0).toUpperCase())+'</div><div>'
            +'<div class="wkr-name">'+esc(name)+(r.hidden?' <span class="wkr-hidden-tag">'+T.hiddenTag+'</span>':'')+'</div>'
            +'<div>'+stars(r.rating)+' <span class="wkr-date">'+esc(fmtDate(r.created_at))+'</span></div></div></div>'
            +'<p class="wkr-body">'+esc(r.body)+'</p><div></div>';
          var bar=d.lastChild;
          if(isAdmin){var hb=document.createElement('button');hb.className='wkr-admin-btn';hb.textContent=r.hidden?T.showAgain:T.hide;
            hb.addEventListener('click',function(){hb.disabled=true;
              api('wk_reviews?id=eq.'+r.id,{method:'PATCH',body:JSON.stringify({hidden:!r.hidden})})
              .then(function(){mountManage(el);}).catch(function(){hb.disabled=false;});});
            bar.appendChild(hb);}
          if(true) /* own list, or admin: delete allowed by RLS */{var db=document.createElement('button');db.className='wkr-admin-btn';db.textContent=T.del;
            db.addEventListener('click',function(){if(!confirm(T.delConfirm))return;db.disabled=true;
              api('wk_reviews?id=eq.'+r.id,{method:'DELETE'}).then(function(){mountManage(el);})
              .catch(function(){db.disabled=false;});});
            bar.appendChild(db);}
          list.appendChild(d);
        });
      }).catch(function(){el.innerHTML='<div class="wkr-card"><div class="wkr-err">'+T.loadErr+'</div></div>';});
    });
  });
}

function boot(){
  var mounts=document.querySelectorAll('[data-wk-reviews]');
  if(!mounts.length)return;
  injectCSS();
  mounts.forEach(function(el){
    var kind=el.dataset.wkReviews;
    if(kind==='form'){
      /* only after the horoscope story has actually been viewed */
      var story=document.getElementById('story');
      if(story&&story.textContent.trim().length<50){
        el.style.display='none';
        var obs=new MutationObserver(function(){
          if(story.textContent.trim().length>=50){obs.disconnect();el.style.display='';mountForm(el);}});
        obs.observe(story,{childList:true,subtree:true});
        return;
      }
      mountForm(el);
    }
    else if(kind==='manage')mountManage(el);
    else mountDisplay(el);
  });
}
/* RULE #69 — the widget must follow the සිං/En toggle AFTER it has mounted,
   not only the language at arrival: arriving in Sinhala and tapping En left
   the whole reviews section Sinhala (and the reverse). On toggle, rebuild
   the dictionary and remount every already-mounted section; a form draft
   in progress is carried across. Sections not yet mounted (form waiting
   for the story, boot waiting for WKAuth) pick up the new dictionary when
   they mount. */
function setLang(en){
  if(en===EN)return;
  EN=en;T=dict(EN);
  document.querySelectorAll('[data-wk-reviews]').forEach(function(el){
    if(!el.classList.contains('wkr'))return;
    var kind=el.dataset.wkReviews;
    if(kind==='form'){
      var ta=el.querySelector('#wkr-body');
      if(ta){el.dataset.wkrDraft=ta.value;
        el.dataset.wkrRating=String(el.querySelectorAll('.wkr-pick button.on').length);}
      mountForm(el);
    }
    else if(kind==='manage')mountManage(el);
    else mountDisplay(el);
  });
}
['lb-si','lb-en'].forEach(function(id){
  var b=document.getElementById(id);
  if(b)b.addEventListener('click',function(){setLang(id==='lb-en');});
});
/* Wait for WKAuth.ready first: an expired access token is refreshed there,
   and mounting before it lands showed signed-in users a sign-in prompt
   that never corrected itself (bug hunt area 9, 2026-12-16). */
function bootWhenReady(){
  if(window.WKAuth&&WKAuth.ready){
    var done=false,go=function(){if(!done){done=true;boot();}};
    WKAuth.ready.then(go,go);setTimeout(go,8000);
  }else boot();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bootWhenReady);else bootWhenReady();
})();
