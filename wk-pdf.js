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
      var n=0;
      ['html2canvas.min.js','jspdf.umd.min.js'].forEach(function(src){
        var s=document.createElement('script'); s.src=src;
        s.onload=function(){ if(++n===2) res(); };
        s.onerror=function(){ rej(new Error('lib load failed')); };
        document.head.appendChild(s);
      });
    });
    return loading;
  }
  function ensureStyle(){
    if(document.getElementById('wk-pdf-style')) return;
    var st=document.createElement('style'); st.id='wk-pdf-style';
    st.textContent=
    '.wk-pdf-doc{position:absolute;left:-10000px;top:0;background:#fff;color:#111;font-family:"Noto Sans Sinhala",sans-serif;padding:34px 40px;box-sizing:border-box}'+
    '.wk-pdf-doc .wk-pdf-head{text-align:center;margin:0 0 18px;padding-bottom:12px;border-bottom:3px double #B8860B}'+
    '.wk-pdf-doc .wk-pdf-head .wm{font-family:"Noto Serif Sinhala",serif;font-size:30px;font-weight:700;color:#7C5C05;line-height:1.35}'+
    '.wk-pdf-doc .wk-pdf-head .sub{color:#5D6A82;font-size:13px;margin-top:2px}'+
    '.wk-pdf-doc .wk-pdf-title{text-align:center;font-family:"Noto Serif Sinhala",serif;font-size:20px;font-weight:700;color:#7a5806;margin:0 0 14px}'+
    '.wk-pdf-doc .wk-pdf-foot{margin-top:20px;padding-top:10px;border-top:1px solid #B8860B;text-align:center;color:#7C5C05;font-size:13px}'+
    '.wk-pdf-doc .tslider,.wk-pdf-doc .rect-scale{display:none!important}'+
    '.wk-pdf-doc button,.wk-pdf-doc input,.wk-pdf-doc select,.wk-pdf-doc textarea,.wk-pdf-doc .trow,.wk-pdf-doc .no-print,.wk-pdf-doc .wk-wall,.wk-pdf-doc .wk-inline-auth,.wk-pdf-doc .print-bar,.wk-pdf-doc .desc,.wk-pdf-doc .hb-row,.wk-pdf-doc .hb-panel{display:none!important}'+
    '.wk-pdf-doc .card{background:#fff!important;color:#111!important;border:1px solid #e5d9b8!important;box-shadow:none!important;padding:18px 20px!important;margin:0 0 16px!important;border-radius:10px}'+
    '.wk-pdf-doc h2{color:#7a5806!important;border-bottom:2px solid rgba(201,162,39,.5);padding-bottom:6px;font-size:21px;line-height:1.5}'+
    '.wk-pdf-doc h3{color:#7a5806!important}'+
    '.wk-pdf-doc .txt,.wk-pdf-doc p{color:#111!important;font-size:16.5px;line-height:1.95}'+
    '.wk-pdf-doc a{color:#7a5806!important;text-decoration:none}'+
    '.wk-pdf-doc table{width:100%;border-collapse:collapse;font-size:13.5px}'+
    '.wk-pdf-doc th{background:#fdf6e0!important;color:#7C5C05;padding:6px 7px;border-bottom:2px solid #d8c690;text-align:left}'+
    '.wk-pdf-doc td{padding:5px 7px;border-bottom:1px solid #eee2c4;color:#111}'+
    '.wk-pdf-doc .tscroll,.wk-pdf-doc .hf-scroll{overflow:visible!important}'+
    /* fit-to-page (2026-12-13): wide tables must shrink/wrap inside A4,
       never clip at right edge; charts in a fixed 3-col grid */
    '.wk-pdf-doc .hf-table{white-space:normal!important;font-size:11.5px!important;table-layout:auto}'+
    '.wk-pdf-doc .hf-table th,.wk-pdf-doc .hf-table td{padding:4px 5px!important;word-break:break-word;overflow-wrap:anywhere}'+
    '.wk-pdf-doc table td,.wk-pdf-doc table th{word-break:break-word;overflow-wrap:anywhere}'+
    '.wk-pdf-doc .hada{padding:22px 18px!important;margin:0!important}'+
    '.wk-pdf-doc .hf-charts{grid-template-columns:repeat(3,1fr)!important;gap:12px!important}'+
    '.wk-pdf-doc .hf-chart{padding:0 2px 12px!important;box-sizing:border-box}'+'.wk-pdf-doc .hf-chart svg{width:100%!important;height:auto!important;display:block;overflow:visible!important;margin-bottom:6px!important;aspect-ratio:1/1!important}'+
    '.wk-pdf-doc img{max-width:100%}'+'.wk-pdf-doc #tk-chart img,.wk-pdf-doc #d60-out img,.wk-pdf-doc #rect-out img{max-width:500px!important;margin:0 auto 6px!important}'+'.wk-pdf-doc .tlist{padding-left:10px!important;margin-left:4px!important}'+
    '.wk-pdf-doc .seal{margin:22px auto 4px}'+
    '.wk-pdf-doc .wk-pdf-photo{display:block;width:100%;height:170px;object-fit:cover;object-position:center 42%;border-radius:12px;margin:0 0 16px;border:1px solid #e5d9b8}'+'.wk-pdf-doc.wk-pdf-land .wk-pdf-photo{height:105px}'+
    '.wk-pdf-doc .tool{background:#fff!important;border:none!important;box-shadow:none!important;padding:0!important;margin:0!important}'+
    '.wk-pdf-doc svg{max-width:100%!important;height:auto!important}'+
    '.wk-pdf-doc .hf-chart svg{width:100%!important}'+'.wk-pdf-doc .tool>h2{display:none!important}';
    document.head.appendChild(st);
  }
  function buildDoc(el,opts){
    ensureStyle();
    var doc=document.createElement('div'); doc.className='wk-pdf-doc'+(opts.landscape?' wk-pdf-land':'');
    doc.style.width=(opts.landscape?1123:(opts.size==='a5'?559:794))+'px';
    var head=document.createElement('div'); head.className='wk-pdf-head';
    head.innerHTML='<div class="wm">වේලාපත්කඩ</div><div class="sub">Welapathkada · welaapathkada.github.io</div>';
    doc.appendChild(head);
    var photo=document.createElement('img'); photo.className='wk-pdf-photo';
    photo.src=opts.photo||'wheel-light.jpg'; photo.alt='';
    doc.appendChild(photo);
    if(opts.title){ var t=document.createElement('div'); t.className='wk-pdf-title'; t.textContent=opts.title; doc.appendChild(t); }
    var clone=el.cloneNode(true);
    clone.removeAttribute('id');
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
    doc.appendChild(clone);
    var foot=document.createElement('div'); foot.className='wk-pdf-foot';
    foot.textContent='වේලාපත්කඩ — Welapathkada · welaapathkada.github.io';
    doc.appendChild(foot);
    document.body.appendChild(doc);
    /* html2canvas truncates inline SVG height (chart bottom border lost):
       replace each chart SVG with an <img> of the same SVG at explicit
       square size, which rasterises whole (2026-12-13 fix) */
    doc.querySelectorAll('svg[viewBox]').forEach(function(sv){
      var vb=sv.getAttribute('viewBox').trim().split(/[\s,]+/).map(Number);
      var w=sv.getBoundingClientRect().width;
      if(!(w>0 && vb.length===4 && vb[2]>0)) return;
      sv.setAttribute('xmlns','http://www.w3.org/2000/svg');
      sv.setAttribute('width','900'); sv.setAttribute('height',String(Math.round(900*vb[3]/vb[2])));
      sv.setAttribute('font-family','"Noto Sans Sinhala",sans-serif');
      var sty=document.createElementNS('http://www.w3.org/2000/svg','style');
      sty.textContent='line{stroke:#8a6d1f;stroke-width:1}.num{fill:#b8860b;font-size:9px;font-weight:700}.plt{fill:#1a1a2e;font-size:11px;font-weight:700}.ctr{fill:#1a1a2e;font-size:14px;font-weight:800}.lgm{fill:#8a6d1f;font-size:9px;font-weight:700}text{font-family:"Noto Sans Sinhala",sans-serif}';
      sv.insertBefore(sty,sv.firstChild);
      var bg=document.createElementNS('http://www.w3.org/2000/svg','rect');
      bg.setAttribute('x',vb[0]); bg.setAttribute('y',vb[1]);
      bg.setAttribute('width',vb[2]); bg.setAttribute('height',vb[3]);
      bg.setAttribute('fill','none'); bg.setAttribute('stroke','#8a6d1f'); bg.setAttribute('stroke-width','1.2');
      sv.insertBefore(bg,sty.nextSibling);
      var img=document.createElement('img');
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(sv));
      img.style.cssText='width:100%;height:auto;display:block;margin:0 auto 6px';
      sv.parentNode.replaceChild(img,sv);
    });
    return doc;
  }
  function whiteBreak(ctx,w,yMin,yMax){
    /* find a mostly-white row near yMax to break pages between text lines */
    try{
      var img=ctx.getImageData(0,yMin,w,yMax-yMin), d=img.data;
      for(var y=yMax-yMin-1;y>0;y-=2){
        var dark=0, off=y*w*4;
        for(var x=0;x<w;x+=8){ if(d[off+x*4]<235||d[off+x*4+1]<235||d[off+x*4+2]<235){ dark++; if(dark>6) break; } }
        if(dark<=6) return yMin+y;
      }
    }catch(e){}
    return yMax;
  }
  function download(el,filename,opts){
    opts=opts||{};
    return loadLibs().then(function(){
      var doc=buildDoc(el,opts);
      var imgs=[].slice.call(doc.querySelectorAll('img'));
      return Promise.all(imgs.map(function(im){ return im.complete?Promise.resolve():new Promise(function(r){im.onload=r;im.onerror=r;}); })).then(function(){ return renderDoc(doc,opts,filename); });
    });
  }
  function collectZones(doc,scale){
    /* elements a page break must never cut through (charts, rows, headings) */
    var docTop=doc.getBoundingClientRect().top, zones=[];
    doc.querySelectorAll('.hf-chart,figure,tr,h2,h3,h4,.kv>div,.hf-grid>div,.wk-pdf-photo,svg,img,#tk-chart,.tkchips').forEach(function(n){
      var r=n.getBoundingClientRect(); if(r.height<4) return;
      var extra=/^H[234]$/.test(n.tagName)?130:0; /* keep heading with what follows */
      zones.push({top:Math.round((r.top-docTop)*scale)-8,bottom:Math.round((r.bottom-docTop+extra)*scale)+14});
    });
    return zones;
  }
  function renderDoc(doc,opts,filename){
      var scale=1.5;
      var zones=collectZones(doc,scale);
      return window.html2canvas(doc,{scale:scale,backgroundColor:'#ffffff',useCORS:true,logging:false,width:doc.offsetWidth,windowWidth:doc.offsetWidth}).then(function(canvas){
        doc.remove();
        var size=opts.size==='a5'?'a5':'a4';
        var pdf=new window.jspdf.jsPDF({unit:'mm',format:size,orientation:opts.landscape?'landscape':'portrait',compress:true});
        var pw=pdf.internal.pageSize.getWidth(), ph=pdf.internal.pageSize.getHeight();
        var margin=10, imgW=pw-margin*2;
        var pxPerMm=canvas.width/imgW;
        var pagePx=Math.floor((ph-margin*2)*pxPerMm);
        var ctx=canvas.getContext('2d');
        var y=0, first=true;
        while(y<canvas.height){
          var end=Math.min(y+pagePx,canvas.height);
          if(end<canvas.height){
            end=whiteBreak(ctx,canvas.width,y+Math.floor(pagePx*0.82),end);
            /* never break inside a chart/table-row/heading zone: move the
               break to just above the zone so it starts the next page whole */
            for(var pass=0;pass<12;pass++){
              var moved=false;
              for(var zi=0;zi<zones.length;zi++){
                var z=zones[zi];
                if(end>z.top && end<z.bottom && (z.bottom-z.top)<pagePx*0.92){
                  if(z.bottom<=y+pagePx){ end=z.bottom; }
                  else if(z.top>y+pagePx*0.25){ end=z.top; }
                  else continue;
                  moved=true; break;
                }
              }
              if(!moved) break;
            }
          }
          var sliceH=end-y;
          var c=document.createElement('canvas'); c.width=canvas.width; c.height=sliceH;
          var cx=c.getContext('2d'); cx.fillStyle='#fff'; cx.fillRect(0,0,c.width,c.height);
          cx.drawImage(canvas,0,y,canvas.width,sliceH,0,0,canvas.width,sliceH);
          if(!first) pdf.addPage(size,opts.landscape?'landscape':'portrait');
          first=false;
          pdf.addImage(c.toDataURL('image/jpeg',0.82),'JPEG',margin,margin,imgW,sliceH/pxPerMm);
          y=end;
        }
        pdf.save(filename);
        return {pages:pdf.getNumberOfPages()};
      }).catch(function(e){ doc.remove(); throw e; });
  }
  window.WKPDF={download:download};
})();
