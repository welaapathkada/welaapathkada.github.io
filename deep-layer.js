<script>
// ===== Welapathkada DEEP LAYER v1: Ashtakavarga + Gochara/Vedha/Sade Sati + Pratyantardasha =====
const BAV_TABLE = {
Sun:[[1,2,4,7,8,9,10,11],[3,6,10,11],[1,2,4,7,8,9,10,11],[3,5,6,9,10,11,12],[5,6,9,11],[6,7,12],[1,2,4,7,8,9,10,11],[3,4,6,10,11,12]],
Moon:[[3,6,7,8,10,11],[1,3,6,7,9,10,11],[2,3,5,6,10,11],[1,3,4,5,7,8,10,11],[1,2,4,7,8,10,11],[3,4,5,7,9,10,11],[3,5,6,11],[3,6,10,11]],
Mars:[[3,5,6,10,11],[3,6,11],[1,2,4,7,8,10,11],[3,5,6,11],[6,10,11,12],[6,8,11,12],[1,4,7,8,9,10,11],[1,3,6,10,11]],
Mercury:[[5,6,9,11,12],[2,4,6,8,10,11],[1,2,4,7,8,9,10,11],[1,3,5,6,9,10,11,12],[6,8,11,12],[1,2,3,4,5,8,9,11],[1,2,4,7,8,9,10,11],[1,2,4,6,8,10,11]],
Jupiter:[[1,2,3,4,7,8,9,10,11],[2,5,7,9,11],[1,2,4,7,8,10,11],[1,2,4,5,6,9,10,11],[1,2,3,4,7,8,10,11],[2,5,6,9,10,11],[3,5,6,12],[1,2,4,5,6,7,9,10,11]],
Venus:[[8,11,12],[1,2,3,4,5,8,9,11,12],[3,4,6,9,11,12],[3,5,6,9,11],[5,8,9,10,11],[1,2,3,4,5,8,9,10,11],[3,4,5,8,9,10,11],[1,2,3,4,5,8,9,11]],
Saturn:[[1,2,4,7,8,10,11],[3,6,11],[3,5,6,10,11,12],[6,8,9,10,11,12],[5,6,11,12],[6,11,12],[3,5,6,11],[1,3,4,6,10,11]]};
const AV_PLANETS = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
function ashtakavarga(sid, lagna){
  const contribSigns = AV_PLANETS.map(p => Math.floor(sid[p]/30));
  contribSigns.push(Math.floor(lagna/30));
  const bav = {};
  for (const t of AV_PLANETS){
    const row = new Array(12).fill(0);
    BAV_TABLE[t].forEach((houses, s) => { for (const h of houses) row[(contribSigns[s] + h - 1) % 12]++; });
    bav[t] = row;
  }
  const sav = new Array(12).fill(0);
  for (const t of AV_PLANETS) for (let i = 0; i < 12; i++) sav[i] += bav[t][i];
  return { bav, sav };
}
const GOCH = { Sun:{3:9,6:12,10:4,11:5}, Moon:{1:5,3:9,6:12,7:2,10:4,11:8}, Mars:{3:12,6:9,11:5},
  Mercury:{2:5,4:3,6:9,8:1,10:7,11:12}, Jupiter:{2:12,5:4,7:3,9:10,11:8},
  Venus:{1:8,2:7,3:1,4:10,5:9,8:5,9:11,11:6,12:3}, Saturn:{3:12,6:9,11:5}, Rahu:{3:12,6:9,11:5}, Ketu:{3:12,6:9,11:5} };
const VEDHA_FREE = { 'Sun>Saturn':1, 'Saturn>Sun':1, 'Moon>Mercury':1, 'Mercury>Moon':1 };
function houseFrom(fromSign, toSign){ return ((toSign - fromSign + 12) % 12) + 1; }
function gochara(natalMoonSign, tSid){
  const tSign = {}; for (const k in tSid) tSign[k] = Math.floor(tSid[k]/30);
  const out = {};
  for (const p of ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu']){
    const h = houseFrom(natalMoonSign, tSign[p]);
    const vedhaHouse = GOCH[p][h];
    let verdict = 'hard', blockedBy = null;
    if (vedhaHouse !== undefined){
      verdict = 'good';
      for (const q of ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu']){
        if (q === p) continue;
        if (VEDHA_FREE[p + '>' + q]) continue;
        if (houseFrom(natalMoonSign, tSign[q]) === vedhaHouse){ verdict = 'blocked'; blockedBy = q; break; }
      }
    }
    out[p] = { sign: tSign[p], house: h, verdict, blockedBy };
  }
  return out;
}
const VIM_ORDER = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
const VIM_YEARS = {Ketu:7,Venus:20,Sun:6,Moon:10,Mars:7,Rahu:18,Jupiter:16,Saturn:19,Mercury:17};
function pratyantardashas(ad){
  const span = ad.end - ad.start, startIdx = VIM_ORDER.indexOf(ad.lord);
  const res = []; let t = new Date(ad.start);
  for (let i = 0; i < 9; i++){
    const lord = VIM_ORDER[(startIdx + i) % 9];
    const dur = span * VIM_YEARS[lord] / 120;
    const end = new Date(t.getTime() + dur);
    res.push({ lord, start: new Date(t), end }); t = end;
  }
  return res;
}
function transitSidereal(){
  const n = new Date();
  return computeChart(n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate(), n.getUTCHours() + n.getUTCMinutes()/60, 0, 0, 0).sid;
}
const DT = {
si:{ title:'දැන් ඔබේ තත්ත්වය — ගැඹුරු විග්‍රහය', today:'අද අහසේ ග්‍රහයෝ — සඳු ඉන්න රාශියෙන් ගණන් කරලා',
  pd:'දැන් යන ප්‍රත්‍යන්තර දශාව', house:'වැනි භාවයේ', good:'හිතකර', blocked:'හිතකර වුණාට වේදාවෙන් අවහිරයි', hard:'අභියෝගාත්මක',
  blockedBy:'අවහිර කරන්නා', bindu:'එම රාශියේ තම බින්දු', strong:'ශක්තිමත් ආධාරය', mid:'මධ්‍යම ආධාරය', weak:'දුර්වල ආධාරය',
  sadeRise:'ශනි සාදේ සාතී — නැගෙන අවධිය: සඳුට දොළොස්වැනි භාවයේ ශනි. වියදම්, පිටත් වීම් සහ නින්දට බාධා වැඩි විය හැකි කාලය.',
  sadePeak:'ශනි සාදේ සාතී — උච්ච අවධිය: ශනි සඳු උඩින්ම යනවා. මනස, සෞඛ්‍යය සහ නිවසේ පීඩනය වැඩිම කාලය — ඉවසීමෙන් ගත යුතුයි.',
  sadeSet:'ශනි සාදේ සාතී — බසින අවධිය: සඳුට දෙවැනි භාවයේ ශනි. පවුල සහ මුදල් පැත්තෙන් පෙර තීරණවල ප්‍රතිඵල එන කාලය; පීඩනය ක්‍රමයෙන් අඩු වෙනවා.',
  kantaka:'කණ්ටක ශනි — ශනි සඳුට හතරවැනි භාවයේ: නිවස, මව සහ මනස පැත්තෙන් පීඩනයක් විය හැකි කාලය.',
  ashtama:'අෂ්ටම ශනි — ශනි සඳුට අටවැනි භාවයේ: සෞඛ්‍යය සහ හදිසි වෙනස්කම් ගැන විශේෂයෙන් සැලකිලිමත් විය යුතු කාලය.',
  sadeNone:'දැන් ශනි සාදේ සාතී, කණ්ටක හෝ අෂ්ටම ශනි කාලයක් නැත.',
  cols:['ග්‍රහයා','රාශිය','සඳුගෙන් භාවය','තත්ත්වය'], savStrong:'ඔබේ ශක්තිමත්ම භාවය', savWeak:'ඔබේ දුර්වලම භාවය', savBindu:'බින්දු', transitHead:'ගෝචාරය (අද)' },
en:{ title:'Your present situation — deep analysis', today:'Today\u2019s transits — counted from your Moon sign',
  pd:'Current pratyantardasha', house:'house', good:'Favourable', blocked:'Favourable but blocked by vedha', hard:'Challenging',
  blockedBy:'blocked by', bindu:'own bindus in that sign', strong:'strong support', mid:'medium support', weak:'weak support',
  sadeRise:'Shani Sade Sati — rising phase: Saturn in the 12th from your Moon. A period when expenses, departures and disturbed sleep can increase.',
  sadePeak:'Shani Sade Sati — peak phase: Saturn passes over your Moon itself. The heaviest pressure on mind, health and home — a time for patience.',
  sadeSet:'Shani Sade Sati — setting phase: Saturn in the 2nd from your Moon. Results of earlier decisions arrive in family and money matters; pressure gradually eases.',
  kantaka:'Kantaka Shani — Saturn in the 4th from your Moon: pressure can come through home, mother and peace of mind.',
  ashtama:'Ashtama Shani — Saturn in the 8th from your Moon: a period to be especially careful with health and sudden changes.',
  sadeNone:'No Sade Sati, Kantaka or Ashtama Shani period is running now.',
  cols:['Planet','Sign','House from Moon','Verdict'], savStrong:'Your strongest house', savWeak:'Your weakest house', savBindu:'bindus', transitHead:'Transits (today)' } };
let deepBuilt = false;
function buildDeep(){
  const dv = document.getElementById('f-date').value, tv = document.getElementById('f-time').value;
  if (!dv || !tv) return;
  const u = DT[LANG], pn = PN(), sg = SG();
  const parts = dv.split('-').map(Number), tp = tv.split(':').map(Number);
  const place = PLACES[Number(document.getElementById('f-place').value)];
  const c = computeChart(parts[0], parts[1], parts[2], tp[0] + tp[1]/60, slTZ(dv), place[2], place[3]);
  const moonSign = Math.floor(c.sid.Moon/30), lagnaSign = Math.floor(c.lagna/30);
  const av = ashtakavarga(c.sid, c.lagna);
  const tSid = transitSidereal();
  const go = gochara(moonSign, tSid);
  const birth = new Date(parts[0], parts[1] - 1, parts[2]);
  const dtl = dashaTimeline(c.sid.Moon, birth), now = new Date();
  const curMD = dtl.periods.find(p => now >= p.start && now < p.end);
  let pdHtml = '';
  if (curMD){
    const ads = antardashas(curMD), curAD = ads.find(a => now >= a.start && now < a.end);
    if (curAD){
      const pds = pratyantardashas(curAD), curPD = pds.find(a => now >= a.start && now < a.end);
      if (curPD) pdHtml = '<p class="txt"><b>' + u.pd + ':</b> ' + pn[curPD.lord] + ' — ' + fmt(curPD.start) + ' → ' + fmt(curPD.end) + '</p>';
    }
  }
  const satHouse = go.Saturn.house;
  let sadeHtml;
  if (satHouse === 12) sadeHtml = u.sadeRise; else if (satHouse === 1) sadeHtml = u.sadePeak;
  else if (satHouse === 2) sadeHtml = u.sadeSet; else if (satHouse === 4) sadeHtml = u.kantaka;
  else if (satHouse === 8) sadeHtml = u.ashtama; else sadeHtml = u.sadeNone;
  let rows = '';
  for (const p of ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu']){
    const g = go[p];
    const vTxt = g.verdict === 'good' ? u.good : (g.verdict === 'blocked' ? u.blocked + ' (' + u.blockedBy + ': ' + pn[g.blockedBy] + ')' : u.hard);
    let bTxt = '';
    if (AV_PLANETS.includes(p)){
      const b = av.bav[p][g.sign];
      bTxt = ' · ' + u.bindu + ' ' + b + '/8 — ' + (b >= 5 ? u.strong : (b === 4 ? u.mid : u.weak));
    }
    rows += '<tr><td>' + pn[p] + '</td><td>' + sg[g.sign] + '</td><td>' + g.house + '</td><td>' + vTxt + bTxt + '</td></tr>';
  }
  let strongH = 1, weakH = 1;
  for (let h = 1; h <= 12; h++){
    const s = (lagnaSign + h - 1) % 12;
    if (av.sav[s] > av.sav[(lagnaSign + strongH - 1) % 12]) strongH = h;
    if (av.sav[s] < av.sav[(lagnaSign + weakH - 1) % 12]) weakH = h;
  }
  const savHtml = '<p class="txt">' + u.savStrong + ': <b>' + strongH + ' ' + u.house + '</b> (' + u.savBindu + ' ' + av.sav[(lagnaSign + strongH - 1) % 12] + ') · ' +
    u.savWeak + ': <b>' + weakH + ' ' + u.house + '</b> (' + u.savBindu + ' ' + av.sav[(lagnaSign + weakH - 1) % 12] + ')</p>';
  const old = document.getElementById('deepcard'); if (old) old.remove();
  const card = document.createElement('div');
  card.className = 'card'; card.id = 'deepcard';
  card.innerHTML = '<h2>' + u.title + '</h2>' + pdHtml +
    '<p class="txt">' + sadeHtml + '</p>' + savHtml +
    '<h2 style="margin-top:14px">' + u.transitHead + '</h2><div class="small">' + u.today + ' · ' + fmt(now) + '</div>' +
    '<table style="margin-top:8px"><thead><tr><th>' + u.cols[0] + '</th><th>' + u.cols[1] + '</th><th>' + u.cols[2] + '</th><th>' + u.cols[3] + '</th></tr></thead><tbody>' + rows + '</tbody></table>';
  const res = document.getElementById('result');
  res.insertBefore(card, res.children[3] || null);
  deepBuilt = true;
}
document.getElementById('btn').addEventListener('click', buildDeep);
document.getElementById('lb-si').addEventListener('click', () => { if (deepBuilt) buildDeep(); });
document.getElementById('lb-en').addEventListener('click', () => { if (deepBuilt) buildDeep(); });
</script>
