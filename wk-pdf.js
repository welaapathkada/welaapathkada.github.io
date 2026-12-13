/* Welapathkada direct PDF download (2026-12-12, Dilshan: real download,
   designed A4 document, not print screen / webpage dump).
   Builds a clean document node, renders with html2canvas, paginates to
   A4 (or A5) with jsPDF, saves a real .pdf file. */
(function(){
  var loading=null;
  function loadLibs(){
    if(window.html2canvas && window.jspdf) return Promise.resolve();
    if(loading) return loading;
    loading=new Promise(function(res,rej){
      var n=0,done=false;
      var timer=setTimeout(function(){ if(!done){done=true;loading=null;rej(new Error('lib load timeout'));} },20000);
      ['html2canvas.min.js','jspdf.umd.min.js'].forEach(function(src){
        var s=document.createElement('script'); s.src=src;
        s.onload=function(){ if(++n===2&&!done){done=true;clearTimeout(timer);res();} };
        s.onerror=function(){ if(!done){done=true;clearTimeout(timer);loading=null;rej(new Error('lib load failed'));} };
        document.head.appendChild(s);
      });
    });
    return loading;
  }
  var logoPromise=null;
  function loadLogo(){
    if(logoPromise) return logoPromise;
    logoPromise=new Promise(function(res){
      var im=new Image();
      im.onload=function(){ try{ var c=document.createElement('canvas'); c.width=300; c.height=84; var cx=c.getContext('2d'); cx.fillStyle='#fff'; cx.fillRect(0,0,300,84); cx.drawImage(im,0,0,300,84); res(c.toDataURL('image/jpeg',0.85)); }catch(e){ res(null); } };
      im.onerror=function(){ res(null); };
      im.src='logo-horizontal-scorpion3.png';
    });
    return logoPromise;
  }
  /* clear loading progress on the tapped button (Dilshan 2026-12-13:
     PDF slow, button looked dead — spinner + % + fill bar, updated
     between chunks with a paint yield so it really shows) */
  function makeProgress(opts){
    var btn=opts&&opts.button; if(!btn) return function(){};
    ensureStyle();
    var en=opts.en!=null?!!opts.en:(function(){try{return localStorage.getItem('wk-lang')==='en';}catch(e){return false;}})();
    return function(pct,page,total){
      pct=Math.max(0,Math.min(100,Math.round(pct)));
      var label=en?('Preparing PDF… '+pct+'%'):('PDF එක සකස් වෙමින්… '+pct+'%');
      if(page&&total) label+=' ('+(en?'page ':'පිටු ')+page+'/'+total+')';
      btn.innerHTML='<span class="wk-pdf-spin"></span>'+label;
      btn.style.background='linear-gradient(90deg,rgba(201,162,39,.5) '+pct+'%,rgba(201,162,39,.08) '+pct+'%)';
    };
  }
  function clearProgress(opts){ var btn=opts&&opts.button; if(btn) btn.style.background=''; }
  function paint(){ return new Promise(function(r){ requestAnimationFrame(function(){ setTimeout(r,0); }); }); }
  function ensureStyle(){
    if(document.getElementById('wk-pdf-style')) return;
    var st=document.createElement('style'); st.id='wk-pdf-style';
    st.textContent=
    '.wk-pdf-doc{position:absolute;left:-10000px;top:0;background:#fff;color:#111;font-family:"Noto Sans Sinhala",sans-serif;padding:34px 40px;box-sizing:border-box}'+
    /* balanced header: title+name dead centre. Logo lives in the
       page footer with the domain (Dilshan 2026-12-13: මගේ ලෝගෝ එකත්
       පහලින් දාන්න) — no duplicate logo in the header */
    '.wk-pdf-doc .wk-pdf-head{display:block;margin:0 0 18px;padding:2px 0 14px;border-bottom:3px double #111}'+
    '.wk-pdf-doc .wk-pdf-head-text{text-align:center;min-width:0}'+
    '.wk-pdf-doc .wk-pdf-head .sub{color:#111;font-size:12.5px;letter-spacing:.4px;margin-top:3px;white-space:nowrap}'+'.wk-pdf-doc.wk-pdf-a5 .wk-pdf-head .sub{font-size:11px}'+
    /* header with site line only (title already in content below):
       site line alone, centred, slightly larger so header stays balanced */
    '.wk-pdf-doc .wk-pdf-head-notitle .sub{font-size:14px;margin-top:0;color:#111}'+'.wk-pdf-doc.wk-pdf-a5 .wk-pdf-head-notitle .sub{font-size:12px}'+
    '.wk-pdf-doc .wk-pdf-title{text-align:center;font-family:"Noto Serif Sinhala",serif;font-size:21px;font-weight:700;color:#111;margin:0;line-height:1.35;white-space:nowrap}'+'.wk-pdf-doc.wk-pdf-a5 .wk-pdf-title{font-size:17px}'+
    '.wk-pdf-doc .wk-pdf-foot{margin-top:20px;padding-top:10px;border-top:1px solid #111;text-align:center;color:#111;font-size:13px}'+
    '.wk-pdf-doc .tslider,.wk-pdf-doc .rect-scale{display:none!important}'+
    '.wk-pdf-doc button,.wk-pdf-doc input,.wk-pdf-doc select,.wk-pdf-doc textarea,.wk-pdf-doc .trow,.wk-pdf-doc .no-print,.wk-pdf-doc .wk-wall,.wk-pdf-doc .wk-inline-auth,.wk-pdf-doc .print-bar,.wk-pdf-doc .desc,.wk-pdf-doc .hb-row,.wk-pdf-doc .hb-panel{display:none!important}'+
    /* no frames in PDF (Dilshan 2026-12-13: වටේ frame අයින් කරන්න):
       card/offer/figure borders slice across pages and look broken —
       plain text on white, headings separate the sections */
    '.wk-pdf-doc *{animation:none!important;transition:none!important;box-shadow:none!important;color:#111!important;background-color:transparent!important}.wk-pdf-doc{background:#fff!important}'+
    '.wk-pdf-doc .card,.wk-pdf-doc .offer,.wk-pdf-doc .sageframe,.wk-pdf-doc .charts figure,.wk-pdf-doc .now,.wk-pdf-doc section,.wk-pdf-doc article{background:#fff!important;color:#111!important;border:none!important;box-shadow:none!important;padding:4px 2px!important;margin:0 0 18px!important;border-radius:0!important}'+
    '.wk-pdf-doc #story::before{content:none!important}'+
    '.wk-pdf-doc .tkverdict,.wk-pdf-doc .note,.wk-pdf-doc .tnote{background:#fff!important;border:none!important;border-radius:0!important;padding:6px 2px!important;margin:8px 0!important}'+
    '.wk-pdf-doc h2{color:#111!important;border-bottom:2px solid rgba(201,162,39,.5);padding-bottom:6px;font-size:21px;line-height:1.5}'+
    '.wk-pdf-doc h1,.wk-pdf-doc h2,.wk-pdf-doc h3,.wk-pdf-doc h4,.wk-pdf-doc .hada h2,.wk-pdf-doc .hada h3,.wk-pdf-doc .hf-chart h4,.wk-pdf-doc figcaption,.wk-pdf-doc .orn,.wk-pdf-doc .hsub{color:#111!important}'+
    '.wk-pdf-doc .txt,.wk-pdf-doc p{color:#111!important;font-size:16.5px;line-height:1.95}'+
    '.wk-pdf-doc a{color:#111!important;text-decoration:none}'+
    '.wk-pdf-doc table{width:100%;border-collapse:collapse;font-size:13.5px}.wk-pdf-doc .wk-kv-table td{padding:6px 2px;border-bottom:1px dotted #bbb;vertical-align:top}'+
    '.wk-pdf-doc th{background:#fff!important;color:#111;padding:6px 7px;border-bottom:2px solid #111;text-align:left}'+
    '.wk-pdf-doc td{padding:5px 7px;border-bottom:1px solid #ccc;color:#111}'+
    '.wk-pdf-doc .tscroll,.wk-pdf-doc .hf-scroll{overflow:visible!important}'+
    /* fit-to-page (2026-12-13): wide tables must shrink/wrap inside A4,
       never clip at right edge; charts in a fixed 3-col grid */
    '.wk-pdf-doc .hf-table{white-space:normal!important;font-size:11.5px!important;table-layout:auto}'+
    '.wk-pdf-doc .hf-table th,.wk-pdf-doc .hf-table td{padding:4px 5px!important;word-break:break-word;overflow-wrap:anywhere}'+
    '.wk-pdf-doc table td,.wk-pdf-doc table th{word-break:break-word;overflow-wrap:anywhere}'+
    '.wk-pdf-doc .hada,.wk-pdf-doc .hf-sec{background:#fff!important;border:none!important;box-shadow:none!important;padding:2px!important;margin:0!important;border-radius:0!important}'+
    '.wk-pdf-doc .hf-charts{display:flex!important;flex-wrap:wrap;gap:12px!important;align-items:flex-start}.wk-pdf-doc .hf-chart{width:31.5%!important;flex:none}'+'.wk-pdf-doc .charts2{display:flex!important;gap:10px!important;align-items:flex-start}.wk-pdf-doc .charts2 figure{flex:1}'+'.wk-pdf-doc .charts2 figure{margin:0!important;text-align:center}'+'.wk-pdf-doc .charts2 img{width:365px!important;height:365px!important}'+
    '.wk-pdf-doc .hf-chart{padding:0 2px 12px!important;box-sizing:border-box}'+'.wk-pdf-doc .hf-chart svg{width:100%!important;height:auto!important;display:block;overflow:visible!important;margin-bottom:6px!important;aspect-ratio:1/1!important}'+
    '.wk-pdf-doc img{max-width:100%}'+'.wk-pdf-doc #tk-chart{width:440px;max-width:100%;margin:0 auto}'+'.wk-pdf-doc #tk-chart img{width:440px!important;height:440px!important;max-width:100%!important;margin:0 auto 6px!important}'+'.wk-pdf-doc #d60-out img,.wk-pdf-doc #rect-out img{max-width:500px!important;margin:0 auto 6px!important}.wk-pdf-doc.wk-pdf-land #rect-out img{width:230px!important;height:230px!important}'+'.wk-pdf-doc .tlist{padding-left:10px!important;margin-left:4px!important}'+
'.wk-pdf-doc.wk-pdf-land .wk-pdf-head{margin-bottom:12px;padding-bottom:10px}'+'.wk-pdf-doc.wk-pdf-land .wk-pdf-head .wm{font-size:23px}'+'.wk-pdf-doc.wk-pdf-land .wk-pdf-title{font-size:18px}'+
    '.wk-pdf-doc .tool{background:#fff!important;border:none!important;box-shadow:none!important;padding:0!important;margin:0!important}'+
    /* reading birth-detail rows: CSS grid collapses in html2canvas
       (label+value glued, place lost, 2026-12-13 A-Z) — table layout */
    '.wk-pdf-doc .wk-details{display:block!important}.wk-pdf-doc .wk-drow{display:block!important;padding:8px 0!important;border-bottom:1px solid #ddd!important}.wk-pdf-doc .wk-dlab{display:inline-block!important;width:150px!important;font-weight:700;vertical-align:top}.wk-pdf-doc .wk-dval{display:inline-block!important;max-width:520px;vertical-align:top}'+
    '.wk-pdf-doc.wk-pdf-a5 .hf-grid{display:block!important}.wk-pdf-doc.wk-pdf-a5 .hf-grid>div{display:table!important;width:100%!important;padding:6px 2px!important}.wk-pdf-doc.wk-pdf-a5 .hf-grid>div>b{display:table-cell!important;width:150px!important;vertical-align:top}.wk-pdf-doc.wk-pdf-a5 .hf-grid>div>span{display:table-cell!important;vertical-align:top}'+
    '.wk-pdf-doc.wk-pdf-a5 .kv{display:block!important}.wk-pdf-doc.wk-pdf-a5 .kv>div{display:table!important;width:100%!important;padding:6px 2px!important}.wk-pdf-doc.wk-pdf-a5 .kv>div>span{display:table-cell!important;width:150px!important;vertical-align:top}.wk-pdf-doc.wk-pdf-a5 .kv>div>b{display:table-cell!important;vertical-align:top;text-align:left!important}'+
    '.wk-pdf-doc svg{max-width:100%!important;height:auto!important}'+'.wk-pdf-spin{display:inline-block;width:15px;height:15px;margin-right:8px;vertical-align:-2px;border:2.5px solid rgba(17,17,17,.25);border-top-color:#111;border-radius:50%;animation:wkpdfspin .8s linear infinite}@keyframes wkpdfspin{to{transform:rotate(360deg)}}'+
    '.wk-pdf-doc .hf-chart svg{width:100%!important}'+'.wk-pdf-doc .tool>h2{display:none!important}';
    document.head.appendChild(st);
  }
  function buildDoc(el,opts){
    ensureStyle();
    var doc=document.createElement('div'); doc.className='wk-pdf-doc'+(opts.landscape?' wk-pdf-land':'')+(opts.size==='a5'?' wk-pdf-a5':'');
    doc.style.width=(opts.landscape?1123:(opts.size==='a5'?559:794))+'px';
    var head=document.createElement('div'); head.className='wk-pdf-head';
    head.innerHTML='<div class="wk-pdf-head-text"></div>';
    var headText=head.querySelector('.wk-pdf-head-text');
    /* centred header text only (logo is in the footer).
       If the content already carries this title as its heading
       (tatkala: මොහොතේ සටහන), header keeps logo + site line only —
       no duplicate title on top (Dilshan 2026-12-13) */
    var titleInContent=false;
    if(opts.title){ var tt0=opts.title.trim();
      el.querySelectorAll('h1,h2').forEach(function(h){
        if(el.classList&&el.classList.contains('tool')&&h.parentNode===el) return; /* .tool>h2 hidden in PDF doc; header title must show (2026-12-13 A-Z part2: tools PDFs had no title) */
        var spans=[].slice.call(h.querySelectorAll('span')).map(function(s){return s.textContent.trim();});
        if(h.textContent.trim()===tt0 || spans.indexOf(tt0)>=0) titleInContent=true;
      });
    }
    if(opts.title && !titleInContent){ var t=document.createElement('div'); t.className='wk-pdf-title'; t.textContent=opts.title; headText.appendChild(t); }
    else head.classList.add('wk-pdf-head-notitle');
    /* domain lives in the page footer only (Dilshan 2026-12-13:
       Domain website එකේ පහලින්ම දාන්න) — header keeps name only */
    var sub=document.createElement('div'); sub.className='sub'; sub.textContent='Welapathkada'; headText.appendChild(sub);
    doc.appendChild(head);
    /* no photo band (Dilshan 2026-12-13: sun logo stretched, remove) */
    var clone=el.cloneNode(true);
    clone.removeAttribute('id');
    /* iframes/scripts/video + cross-origin imgs stall html2canvas on
       iPhone (imageTimeout was 0 = wait forever, stuck at 18%
       2026-12-13) — a PDF document never needs them */
    clone.querySelectorAll('iframe,script,video,audio,object,embed,canvas').forEach(function(n){n.remove();});
    clone.querySelectorAll('img').forEach(function(im){
      var src=im.getAttribute('src')||'';
      if(/^https?:\/\//i.test(src) && src.indexOf(location.origin)!==0) im.remove();
    });
    if(opts.strip) clone.querySelectorAll(opts.strip).forEach(function(n){n.remove();});
    /* pad chart SVG viewBoxes so edge strokes (bottom border) are never
       clipped by html2canvas rasterisation (2026-12-13 fix) */
    clone.querySelectorAll('svg[viewBox]').forEach(function(sv){
      var vb=sv.getAttribute('viewBox').trim().split(/[\s,]+/).map(Number);
      if(vb.length===4 && vb[2]>0 && vb[3]>0){
        var px=vb[2]*0.02, py=vb[3]*0.02;
        sv.setAttribute('viewBox',(vb[0]-px)+' '+(vb[1]-py)+' '+(vb[2]+px*2)+' '+(vb[3]+py*2));
      }
    });
    /* long tables: split into chunks with repeated header so a page
       break never leaves rows without their header (2026-12-13) */
    clone.querySelectorAll('table').forEach(function(tb){
      var rows=[].slice.call(tb.querySelectorAll('tr'));
      if(rows.length<=13) return;
      var head=rows[0], body=rows.slice(1), parent=tb.parentNode, next=tb.nextSibling;
      for(var i=0;i<body.length;i+=8){
        var nt=tb.cloneNode(false);
        nt.appendChild(head.cloneNode(true));
        body.slice(i,i+8).forEach(function(r){nt.appendChild(r.cloneNode(true));});
        nt.style.marginBottom='10px';
        parent.insertBefore(nt,next);
      }
      tb.remove();
    });
    /* A5 label/value rows: html2canvas glues flex/grid/table-cell
       label+value together (2026-12-13 A-Z part2, A5 birth details
       unreadable) — convert to a real table, which it renders true */
    if(opts.size==='a5'){
      clone.querySelectorAll('.hf-grid,.kv').forEach(function(g){
        var tb=document.createElement('table'); tb.className='wk-kv-table';
        [].slice.call(g.children).forEach(function(r){
          var tr=document.createElement('tr');
          [].slice.call(r.children).forEach(function(c,i){
            var td=document.createElement('td'); td.innerHTML=c.innerHTML;
            if(i===0) td.style.cssText='width:150px;font-weight:700';
            tr.appendChild(td);
          });
          if(tr.children.length) tb.appendChild(tr);
        });
        g.parentNode.replaceChild(tb,g);
      });
    }
    doc.appendChild(clone);
    /* no in-flow footer (orphaned footer made blank last pages);
       domain footer is drawn on every page in renderDoc instead */
    document.body.appendChild(doc);
    /* html2canvas truncates inline SVG height (chart bottom border lost):
       replace each chart SVG with an <img> of the same SVG at explicit
       square size, which rasterises whole (2026-12-13 fix) */
    doc.querySelectorAll('svg[viewBox]').forEach(function(sv){
      var vb=sv.getAttribute('viewBox').trim().split(/[\s,]+/).map(Number);
      var w=sv.getBoundingClientRect().width;
      if(!(w>0 && vb.length===4 && vb[2]>0)) return;
      sv.setAttribute('xmlns','http://www.w3.org/2000/svg');
      sv.removeAttribute('style'); sv.setAttribute('width',String(vb[2])); sv.setAttribute('height',String(vb[3]));
      sv.setAttribute('font-family','"Noto Sans Sinhala",sans-serif');
      var sty=document.createElementNS('http://www.w3.org/2000/svg','style');
      sty.textContent='line,rect{stroke:#111!important}line{stroke-width:1}.num{fill:#111;font-size:9px;font-weight:700}.plt{fill:#111;font-size:11px;font-weight:700}.ctr{fill:#111;font-size:14px;font-weight:800}.lgm{fill:#111;font-size:9px;font-weight:700}text{fill:#111!important;font-family:"Noto Sans Sinhala",sans-serif}';
      sv.insertBefore(sty,sv.firstChild);
      var bg=document.createElementNS('http://www.w3.org/2000/svg','rect');
      bg.setAttribute('x',vb[0]); bg.setAttribute('y',vb[1]);
      bg.setAttribute('width',vb[2]); bg.setAttribute('height',vb[3]);
      bg.setAttribute('fill','none'); bg.setAttribute('stroke','#111'); bg.setAttribute('stroke-width','1.2');
      sv.insertBefore(bg,sty.nextSibling);
      var img=document.createElement('img');
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(sv));
      var iw=Math.min(w,460); img.style.cssText='width:'+iw+'px;height:'+Math.round(iw*vb[3]/vb[2])+'px;max-width:100%;display:block;margin:0 auto 6px';
      sv.parentNode.replaceChild(img,sv);
    });
    return doc;
  }
  function whiteBreak(ctx,w,yMin,yMax){
    /* find a mostly-white row near yMax to break pages between text lines */
    try{
      var img=ctx.getImageData(0,yMin,w,yMax-yMin), d=img.data;
      var bestY=yMax, bestDark=1e9;
      for(var y=yMax-yMin-1;y>0;y-=1){
        var dark=0, off=y*w*4;
        for(var x=0;x<w;x+=1){ if(d[off+x*4]<235||d[off+x*4+1]<235||d[off+x*4+2]<235){ dark++; if(dark>60) break; } }
        if(dark<=1) return yMin+y;
        if(dark<bestDark){ bestDark=dark; bestY=yMin+y; }
      }
      /* no fully white row (dotted table lines): break at the
         emptiest row in the window instead of cutting a chart */
      if(bestDark<=40) return bestY;
    }catch(e){}
    return yMax;
  }
  var wkBusy=false;
  function download(el,filename,opts){
    if(wkBusy) return Promise.resolve({pages:0,via:'busy'});
    wkBusy=true;
    opts=opts||{};
    var prog=makeProgress(opts); prog(3);
    return paint().then(loadLibs).then(function(){ prog(10); return paint(); }).then(function(){
      var doc=buildDoc(el,opts);
      var imgs=[].slice.call(doc.querySelectorAll('img'));
      prog(14);
      return Promise.all(imgs.map(function(im){ return im.complete?Promise.resolve():new Promise(function(r){var t=setTimeout(r,4000);im.onload=function(){clearTimeout(t);r();};im.onerror=function(){clearTimeout(t);r();};}); })).then(function(){
        /* iOS html2canvas draws data-URI SVG imgs at natural size and
           crops them (chart showed only top-left triangle, 2026-12-13):
           rasterise each SVG img to PNG at 3x display size first */
        return Promise.all(imgs.filter(function(im){return im.src.indexOf('data:image/svg')===0;}).map(function(im){
          return new Promise(function(res){
            var w=im.getBoundingClientRect().width||300, h=im.getBoundingClientRect().height||w;
            var c=document.createElement('canvas'); c.width=Math.round(w*1.3); c.height=Math.round(h*1.3);
            var cx=c.getContext('2d'); cx.fillStyle='#fff'; cx.fillRect(0,0,c.width,c.height);
            try{ cx.drawImage(im,0,0,c.width,c.height); im.src=c.toDataURL('image/jpeg',0.88); }catch(e){}
            if(im.complete) res(); else { im.onload=res; im.onerror=res; }
          });
        }));
      }).then(function(){ prog(18); return paint().then(function(){ return renderChunked(doc,opts,filename,prog); }); });
    }).then(function(r){ clearProgress(opts); wkBusy=false; return r; },function(e){ clearProgress(opts); wkBusy=false; throw e; });
  }
  function collectZones(doc,scale){
    /* elements a page break must never cut through (charts, rows, headings) */
    var docTop=doc.getBoundingClientRect().top, zones=[];
    /* NOT whole tables / verdict blocks: treating a tall table as one
       unbreakable zone pushed it to the next page and left a third of
       the page white (2026-12-13). Rows are zones; text splits at
       white rows between lines. */
    doc.querySelectorAll('.hf-chart,.charts2,figure,tr,h2,h3,h4,.kv>div,.hf-grid>div,.wk-pdf-photo,svg,img,#tk-chart,.tkchips').forEach(function(n){
      var r=n.getBoundingClientRect(); if(r.height<4) return;
      var extra=/^H[234]$/.test(n.tagName)?36:0; /* keep heading with what follows */
      zones.push({top:Math.round((r.top-docTop)*scale)-8,bottom:Math.round((r.bottom-docTop+extra)*scale)+14,img:(n.tagName==='IMG'||n.classList.contains('hf-chart')||n.classList.contains('charts2')||n.id==='tk-chart')});
    });
    return zones;
  }

  function renderChunked(doc,opts,filename,prog){ prog=prog||function(){};
    var scale=1.0;
    var pwMm=opts.landscape?297:(opts.size==='a5'?148:210), phMm=opts.landscape?210:(opts.size==='a5'?210:297);
    var pageCss=(phMm-27)*doc.offsetWidth/(pwMm-20);
    /* flatten into blocks that must not split (charts stay whole) */
    var blocks=[];
    function addBlocks(node){
      [].slice.call(node.children).forEach(function(ch){
        var h=ch.getBoundingClientRect().height;
        /* recurse into any tall container (2026-12-13: a story card
           ~0.85 page tall was one unbreakable block, jumped to page 2
           and left page 1 mostly empty). Paragraphs must flow. */
        /* single-child wrappers too (2026-12-13 A-Z: tools result
           #eph-out>.tscroll>table was one tall block; header alone
           packed as chunk 1 = empty first PDF page) */
        if(h>pageCss*0.38 && ch.children.length>=1 && !/^(TABLE|FIGURE)$/.test(ch.tagName) && !ch.classList.contains('hf-chart') && !ch.classList.contains('hf-charts') && !ch.classList.contains('charts2') && !ch.classList.contains('charts') && ch.id!=='tk-chart') addBlocks(ch);
        else if(h>2) blocks.push(ch);
      });
    }
    addBlocks(doc);
    /* pack blocks into page chunks */
    var chunks=[], cur=[], curH=0;
    blocks.forEach(function(b){
      var h=b.getBoundingClientRect().height+18;
      var isHead=/^H[123]$/.test(b.tagName);
      /* pack ~3 pages per html2canvas call (2026-12-13 speed: each
         call re-parses every stylesheet; chart A4 was 11 calls =
         ~98s at 4x CPU throttle. 3-page canvas 794x~3400 is well
         inside iOS canvas limits; page slices below avoid cutting
         charts via zones) */
      if(cur.length && (curH+h>pageCss*1.6 || (isHead && curH+200>pageCss*1.6))){ chunks.push(cur); cur=[]; curH=0; }
      cur.push(b); curH+=h;
    });
    if(cur.length) chunks.push(cur);
    var logoReady=loadLogo();
    var width=doc.offsetWidth;
    var estPages=Math.max(1,Math.round(blocks.reduce(function(a,b){return a+b.getBoundingClientRect().height+18;},0)/pageCss));
    /* render + add to PDF one chunk at a time and release its canvas
       (2026-12-13: keeping every page canvas alive crashed iPhone
       Safari on the chart A4 PDF — button looked dead / page gosak) */
    return logoReady.then(function(logoData){
      var size=opts.size==='a5'?'a5':'a4';
      var pdf=new window.jspdf.jsPDF({unit:'mm',format:size,orientation:opts.landscape?'landscape':'portrait',compress:true});
      var pw=pdf.internal.pageSize.getWidth(), ph=pdf.internal.pageSize.getHeight();
      var margin=10, imgW=pw-margin*2;
      var first=true;
      var seq=Promise.resolve(), donePages=0;
      function renderBlocks(blocks,ci,sc,depth){
        var cd=document.createElement('div'); cd.className=doc.className; cd.style.width=width+'px';
        cd.style.padding='6px 40px';
        blocks.forEach(function(b){ cd.appendChild(b); });
        document.body.appendChild(cd);
        var zones=chunkZones(cd);
        /* heartbeat: % creeps toward chunk end so button never looks
           frozen at 18% on a slow iPhone (2026-12-13) */
        var from=18+74*ci/chunks.length, to=18+74*(ci+1)/chunks.length, tick=from;
        var hb=setInterval(function(){ tick=Math.min(to-1,tick+1); prog(tick,Math.min(donePages+1,estPages),estPages); },900);
        var timedOut=false;
        var render=window.html2canvas(cd,{scale:sc,backgroundColor:'#ffffff',useCORS:true,logging:false,width:width,windowWidth:width,imageTimeout:4000});
        var guard=new Promise(function(res,rej){ setTimeout(function(){ timedOut=true; rej(new Error('chunk timeout')); },35000); });
        return Promise.race([render,guard]).then(function(canvas){
          clearInterval(hb); cd.remove();
          donePages+=addCanvas(canvas,zones); canvas.width=canvas.height=0;
          prog(to,Math.min(donePages,estPages),estPages);
        },function(e){
          clearInterval(hb); cd.remove();
          /* robust fallback: split the chunk in half and retry each
             piece smaller; last resort lower scale. Never hang. */
          if(blocks.length>1 && depth<3){
            var half=Math.ceil(blocks.length/2);
            return renderBlocks(blocks.slice(0,half),ci,sc,depth+1)
              .then(function(){ return renderBlocks(blocks.slice(half),ci,sc,depth+1); });
          }
          if(sc>0.8) return renderBlocks(blocks,ci,0.8,depth+1);
          throw e;
        });
      }
      chunks.forEach(function(chunk,ci){
        seq=seq.then(function(){
          prog(18+74*ci/chunks.length,Math.min(donePages+1,estPages),estPages);
          return paint();
        }).then(function(){ return renderBlocks(chunk,ci,scale,0); });
      });
      return seq.then(function(){ doc.remove(); prog(96); return paint().then(function(){ return finish(pdf,first); }); });
      function chunkZones(cd){
        var top=cd.getBoundingClientRect().top, zones=[];
        cd.querySelectorAll('.hf-chart,.charts2,figure,img,#tk-chart,h2,h3,h4,table').forEach(function(n){
          var r=n.getBoundingClientRect(); if(r.height<4) return;
          var extra=/^H[234]$/.test(n.tagName)?120:0;
          zones.push({top:Math.round(r.top-top)-6,bottom:Math.round(r.bottom-top+extra)+10,head:/^H[234]$/.test(n.tagName),img:/^(FIGURE|IMG)$/.test(n.tagName)||n.classList.contains('hf-chart')||n.classList.contains('charts2')||n.id==='tk-chart'});
        });
        return zones;
      }
      function addCanvas(canvas,zones){
        var pxPerMm=canvas.width/imgW;
        var pagePx=Math.floor((ph-margin-17)*pxPerMm);
        var y=0, made=0;
        while(y<canvas.height){
          var end=Math.min(y+pagePx,canvas.height);
          if(end<canvas.height){
            var cand=null;
            /* break at a real white row in the rendered canvas,
               searching back up to 38% of a page: measured zones
               drift vs html2canvas clone layout and cut charts;
               the white gap above a chart/table is in the pixels */
            var wb=whiteBreak(canvas.getContext('2d'),canvas.width,Math.max(y+Math.floor(pagePx*0.55),end-Math.floor(pagePx*0.38)),end);
            if(wb<end-4) end=wb;
            /* zone-aware break (2026-12-13 A-Z part2): a plain white-row
               slice left headings orphaned at page bottoms and table
               continuations headerless on the next page. If the slice
               falls inside a chart/table, or within a heading + the
               lines that must follow it, move the break to a white row
               above that zone so it starts the next page whole. */
            (zones||[]).forEach(function(z){
              if(z.top<=y+150 || (z.bottom-z.top)>=pagePx*0.92) return;
              /* table only: when a few rows would spill headerless
                 or only header+row would sit at the page bottom.
                 (Heading-orphan pushing was tried 2026-12-13 A-Z
                 part2 and reverted: measured zones drift vs the
                 rendered canvas, it fired on every page and made
                 dozens of near-empty pages.) */
              var hit=!z.head && end>z.top+6 && end<z.bottom-6 && (z.bottom-end<190 || end-z.top<190);
              if(hit && (!cand||z.top<cand.top)) cand=z;
            });
            if(cand){
              var hi=cand.top-6;
              var wb2=whiteBreak(canvas.getContext('2d'),canvas.width,Math.max(y+70,hi-220),Math.max(y+71,hi));
              if(wb2>y+70 && wb2<end) end=wb2;
            }
          }
          var sliceH=end-y; if(sliceH<24) break;
          var c=document.createElement('canvas'); c.width=canvas.width; c.height=sliceH;
          var cx=c.getContext('2d'); cx.fillStyle='#fff'; cx.fillRect(0,0,c.width,c.height);
          cx.drawImage(canvas,0,y,canvas.width,sliceH,0,0,canvas.width,sliceH);
          if(!first) pdf.addPage(size,opts.landscape?'landscape':'portrait');
          first=false;
          pdf.addImage(c.toDataURL('image/jpeg',0.72),'JPEG',margin,margin,imgW,sliceH/pxPerMm);
          c.width=c.height=0; made++;
          if(logoData){ var lh=(size==='a5'?5.5:7), lw=lh*860/240;
            pdf.addImage(logoData,'JPEG',pw/2-lw/2,ph-15.5,lw,lh); }
          pdf.setFont('helvetica','normal'); pdf.setFontSize(8); pdf.setTextColor(17,17,17);
          pdf.text('welaapathkada.github.io',pw/2,ph-4.5,{align:'center'});
          y=end;
        }
        return made;
      }
      function finish(pdf,first){
      var blob=pdf.output('blob'); var pages=pdf.getNumberOfPages();
      function directDownload(){
        var url=URL.createObjectURL(blob); var a=document.createElement('a');
        a.href=url; a.download=filename; a.rel='noopener';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function(){URL.revokeObjectURL(url);},60000);
        return {pages:pages,via:'download'};
      }
      try{
        var file=new File([blob],filename,{type:'application/pdf'});
        if(navigator.canShare && navigator.canShare({files:[file]})){
          return navigator.share({files:[file]}).then(function(){return{pages:pages,via:'share-save'};}).catch(function(e){
            if(e && e.name==='AbortError') return {pages:pages,via:'share-cancelled'};
            return directDownload();
          });
        }
      }catch(e){}
      return directDownload();
      }
    });
  }
  function renderDoc(doc,opts,filename){
      var scale=1.12;
      /* footer logo (same logo as topbar), loaded once as PNG data
         so jsPDF can draw it small and centred above the domain
         on every page, true aspect (860x240), never stretched */
      var logoReady=new Promise(function(res){
        var im=new Image();
        im.onload=function(){ try{ var c=document.createElement('canvas'); c.width=430; c.height=120; c.getContext('2d').drawImage(im,0,0,430,120); res(c.toDataURL('image/png')); }catch(e){ res(null); } };
        im.onerror=function(){ res(null); };
        im.src='logo-horizontal-scorpion3.png';
      });
      return Promise.all([logoReady,window.html2canvas(doc,{scale:scale,backgroundColor:'#ffffff',useCORS:true,logging:false,width:doc.offsetWidth,windowWidth:doc.offsetWidth})]).then(function(pair){ var logoData=pair[0], canvas=pair[1];
        var zones=collectZones(doc,canvas.width/doc.offsetWidth); var vfac=canvas.height/(doc.offsetHeight*(canvas.width/doc.offsetWidth)); zones.forEach(function(z){z.top=Math.round(z.top*vfac);z.bottom=Math.round(z.bottom*vfac);});
        doc.remove();
        var size=opts.size==='a5'?'a5':'a4';
        var pdf=new window.jspdf.jsPDF({unit:'mm',format:size,orientation:opts.landscape?'landscape':'portrait',compress:true});
        var pw=pdf.internal.pageSize.getWidth(), ph=pdf.internal.pageSize.getHeight();
        var margin=10, imgW=pw-margin*2;
        var pxPerMm=canvas.width/imgW;
        /* reserve bottom strip for footer logo + domain so content
           never runs under them */
        var pagePx=Math.floor((ph-margin-17)*pxPerMm);
        var ctx=canvas.getContext('2d');
        /* trim trailing white so no blank last page */
        var contentH=canvas.height;
        try{ var id=ctx.getImageData(0,0,canvas.width,canvas.height),dd=id.data;
          outer: for(var yy=canvas.height-1;yy>0;yy-=3){ var off=yy*canvas.width*4;
            for(var xx=0;xx<canvas.width;xx+=6){ if(dd[off+xx*4]<205||dd[off+xx*4+1]<205||dd[off+xx*4+2]<205){ contentH=Math.min(canvas.height,yy+24); break outer; } } }
        }catch(e){}
        var y=0, first=true;
        while(y<contentH){
          var end=Math.min(y+pagePx,contentH);
          if(end<contentH){
            var cand=null;
            for(var zi=0;zi<zones.length;zi++){ var z=zones[zi];
              if(z.img && end>z.top+6 && end<z.bottom-6 && (z.bottom-z.top)<pagePx*0.92 && z.top>y+70 && (!cand||z.top<cand.top)) cand=z; }
            if(cand) end=cand.top;
            else end=whiteBreak(ctx,canvas.width,Math.max(y+36,end-Math.floor(pagePx*0.06)),end);
          }
          var sliceH=end-y; if(sliceH<36 && !first) break;
          var c=document.createElement('canvas'); c.width=canvas.width; c.height=sliceH;
          var cx=c.getContext('2d'); cx.fillStyle='#fff'; cx.fillRect(0,0,c.width,c.height);
          cx.drawImage(canvas,0,y,canvas.width,sliceH,0,0,canvas.width,sliceH);
          if(!first) pdf.addPage(size,opts.landscape?'landscape':'portrait');
          first=false;
          pdf.addImage(c.toDataURL('image/jpeg',0.66),'JPEG',margin,margin,imgW,sliceH/pxPerMm);
          /* logo + domain at the very bottom of every page
             (Dilshan 2026-12-13): logo centred, small, true aspect,
             domain directly under it */
          if(logoData){ var lh=(size==='a5'?5.5:7), lw=lh*860/240;
            pdf.addImage(logoData,'PNG',pw/2-lw/2,ph-15.5,lw,lh); }
          pdf.setFont('helvetica','normal'); pdf.setFontSize(8);
          pdf.setTextColor(17,17,17);
          pdf.text('welaapathkada.github.io',pw/2,ph-4.5,{align:'center'});
          y=end;
        }
        /* Direct download only (Dilshan 2026-12-13: no opening in
           browser). iOS Safari: share sheet = system Save to Files
           dialog, file lands in Files, PDF never opens in browser.
           Fallback: <a download> blob click (download prompt). */
        var blob=pdf.output('blob');
        var pages=pdf.getNumberOfPages();
        function directDownload(){
          var url=URL.createObjectURL(blob);
          var a=document.createElement('a');
          a.href=url; a.download=filename; a.rel='noopener';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function(){URL.revokeObjectURL(url);},60000);
          return {pages:pages,via:'download'};
        }
        try{
          var file=new File([blob],filename,{type:'application/pdf'});
          if(navigator.canShare && navigator.canShare({files:[file]})){
            return navigator.share({files:[file]}).then(function(){return{pages:pages,via:'share-save'};}).catch(function(e){
              if(e && e.name==='AbortError') return {pages:pages,via:'share-cancelled'};
              return directDownload();
            });
          }
        }catch(e){}
        return directDownload();
      }).catch(function(e){ doc.remove(); throw e; });
  }
  window.WKPDF={download:download};
  /* preload the 550KB PDF libs while idle so the tap starts
     rendering at once instead of downloading+parsing first */
  try{
    var preload=function(){ if(navigator.connection&&navigator.connection.saveData) return; loadLibs().catch(function(){}); loadLogo(); };
    if(window.requestIdleCallback) requestIdleCallback(preload,{timeout:6000});
    else setTimeout(preload,3500);
  }catch(e){}
})();
