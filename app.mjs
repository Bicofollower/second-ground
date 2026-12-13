import {loadSites, analyze, readCoordinates, thresholdRows} from './analysis.mjs';

const $=id=>document.getElementById(id);
const japanese={
  'Explorer':'地図','Compare':'比較','Analysis':'分析','Review queue':'調査計画','Research':'研究','Report':'報告書','Export CSV':'CSV出力','ISHIKAWA, JAPAN':'石川県','Wajima City':'輪島市',
  'Explore flood evidence at temporary housing built after the Noto earthquake.':'能登半島地震後の仮設住宅について、浸水想定と実際の被害記録を確認できます。',
  '＋ Investigate a location or CSV':'＋ 地点・CSVを調べる','Find a site by name or ID':'団地名・IDで検索','All housing types':'全ての住宅種別','All flood bands':'全ての浸水区分','Town-development':'まちづくり型','Conventional':'従来型','3 m or more':'3 m以上','Below 3 m':'3 m未満','Unclassified':'判定不能','Flood reported':'浸水記録あり','Mixed samples':'区分が混在','Reset filters':'リセット',
  'Flood depth':'浸水深','Sediment':'土砂災害','History':'被害記録','Manage layers →':'地図レイヤー →','Show GSI flood layer':'洪水浸水想定区域を表示','Map key +':'凡例 ＋','Map key −':'凡例 −','Modeled river depth':'河川の想定浸水深','Number = grouped sites':'数字は地点数','Flooding reported':'浸水記録あり','Not listed':'記載なし','Reported':'記録あり','Warning color':'警戒区域の色','No clear match':'判定不能','No match':'該当色なし','Sediment warning zones':'土砂災害警戒区域','September 2024 · complex':'2024年9月・団地単位',
  'Landslide':'地すべり','Flood':'洪水','Debris flow':'土石流','Steep slope':'急傾斜地の崩壊','Live map overlays':'地図レイヤー','Overlay opacity':'不透明度','Layer legends and sources ↗':'凡例・出典 ↗','Official GSI colors are separate from site markers. Blank areas do not imply safety.':'公式地図の色と地点の記号は別です。無着色でも安全とは限りません。',
  'CONSTRUCTION SITE':'建設地点','+ Compare':'＋ 比較に追加','Remove':'除外','View comparison →':'比較を見る →','River flood depth':'河川の想定浸水深','Sediment warnings':'土砂災害警戒区域','Nearby flood samples':'周辺の浸水深','Check official map ↗':'公式地図 ↗','Test removing this complex →':'この団地を除外して比較 →','October record ↗':'10月の報告書 ↗','No clear warning match. Not a safety finding.':'警戒区域の色に一致しません。安全を示すものではありません。','Maximum-scenario depth at the center.':'代表点の想定最大規模の浸水深。','Unchecked':'未確認','Needs follow-up':'要再調査','Reviewed':'確認済み','What needs checking? No personal data.':'確認事項（個人情報は入力しないでください）',
  'Compare sites':'地点比較','+ Add a site':'＋ 地点を追加','Clear':'クリア','Compare W-44 with W-29':'W-44とW-29を比較','Evidence':'根拠','Housing':'住宅種別','Original units':'建設戸数','Map record':'地図情報','Straight-line distance':'直線距離','Review status':'確認状況','Sources':'出典','Inspect site →':'地点を確認 →','Distance to':'施設までの距離','Location source ↗':'位置情報の出典 ↗','Wajima Municipal Hospital':'市立輪島病院','Anamizu General Hospital':'公立穴水総合病院','Approximate straight-line distance to this reference facility only, not travel time, nearest care or availability.':'選択した施設への概算直線距離です。所要時間・最寄り施設・診療状況は示しません。',
  'Does counting homes change the picture?':'地点数と戸数で結果は変わるか？','Exposure comparison':'浸水想定の比較','By site':'地点別','By capacity':'戸数別','Depth threshold':'浸水深の基準','Reset experiment':'初期値に戻す','Exclude a complex to test its influence':'団地を除外して影響を調べる','Keep all locations':'全地点を含める','Exclude all Yamagishi':'山岸町全体を除外','Apply exclusions':'除外を適用','Test a location shift':'位置のずれを検証','What if the blanks were known?':'不明な地点の仮定を変更','Try excluding Yamagishi No. 2 →':'山岸町第2団地を除外 →','Restore all locations →':'全地点に戻す →','Hypothetical displacement, not evidence of actual coordinate error.':'仮想の移動であり、実際の位置誤差を示しません。',
  'All complexes':'全団地','Review order':'調査順','Reported flood, blank map':'浸水記録あり・地図は不明','Missing centers':'中心点が不明','Most units':'戸数順','Largest influence':'影響の大きい順','Most unknown centers':'不明地点数順','Most mixed samples':'混在地点数順','Farthest from Wajima hospital':'市立輪島病院から遠い順','Visit budget':'調査可能な団地数','Plan visits':'計画を作成','Top 5':'上位5件','Investigation plan':'調査計画','Check these records first. This is not a ranking of danger. Documented flooding without a readable band comes first, then missing centers, mixed samples and influence on the capacity gap.':'危険度ではなく、記録を調査する優先順です。浸水記録と地図の不一致、欠測、浸水区分の混在、戸数別の差への影響を考慮します。',
  'Investigate locations':'地点調査','Choose on map':'地図で選択','Use W-44 coordinates':'W-44の座標を使用','Check locations':'地点を調査','Locate':'地図で表示','Cancel':'中止','Export these results':'結果を出力','Japan only · exploratory results stay separate from the 52 Wajima records. Use public locations only. The file stays local; tile requests reveal approximate areas to GSI.':'日本国内の公開地点のみ。輪島市の52地点とは別に分析します。ファイルは端末内で処理し、地図取得時に概略位置が地理院等に伝わります。','Columns: lat,lon,units (units optional). Decimal degrees, no thousands separators. Optional header.':'列は緯度,経度,戸数（戸数は任意）。十進度で入力。見出しは任意。',
  'Print / Save PDF':'印刷・PDF保存','Copy report':'報告書をコピー','Copy CSV':'CSVをコピー','Download CSV':'CSVをダウンロード','Site evidence':'地点調査結果','Site comparison':'地点比較','Exposure experiment':'浸水想定の分析','METHODS & SOURCES':'手法と出典','What happens after the headlines?':'報道が落ち着いた後に何が残るか','Why Wajima?':'輪島市を対象とする理由','What we measured':'測定方法','History is separate from the model':'浸水実績とモデルは別の情報です','Data and attribution':'データと出典',
  'Second Ground helps a planner decide which locations and records to check before long-term reuse. It does not certify safety, estimate flooding probabilities or advise residents to relocate.':'長期利用を検討する前に、調査する場所や記録を選ぶためのツールです。安全性の保証、浸水確率の推定、移転の助言は行いません。'
};
function translate(root){
  if(root.nodeType===3){
    const t=root.data.trim();if(!t)return;
    const ja=japanese[t]||t.replace(/^(\d+) sites · (\d+) complexes · ([\d,]+) units$/, '$1地点 · $2団地 · $3戸').replace(/^(\d+) of (\d+) sites$/,'$2地点中$1地点')
      .replace(/^(Conventional|Town-development) · (\d+) (original )?units$/,(_,a,n)=>`${japanese[a]} · ${n}戸`)
      .replace(/^Review this site · (.+)$/,(_,a)=>`地点確認 · ${japanese[a]||a}`).replace(/^Exclude additional complexes/,'追加で除外する団地')
      .replace(/^October report: (\d+) units? with above-floor flooding across this complex, not necessarily at this point\.$/,'10月の報告では団地全体で$1戸の床上浸水。代表点自体の浸水は不明です。')
      .replace('No color at this point','代表点は無着色').replace('Tile unavailable','タイルなし').replace('Nearest observed colored pixel:','最も近い着色地点：').replace('Missing tiles may hide closer pixels.','欠測のため、より近い着色地点がある可能性があります。');
    if(ja!==t)root.data=root.data.replace(t,ja);return;
  }
  if(root.nodeType!==1||root.matches('textarea,script,style,#language'))return;
  if(root.tagName==='OPTION'&&!root.hasAttribute('value'))root.value=root.textContent;
  for(const attr of ['placeholder','aria-label','title'])if(japanese[root.getAttribute(attr)])root.setAttribute(attr,japanese[root.getAttribute(attr)]);
  for(const child of root.childNodes)translate(child);
}
const ja=new URLSearchParams(location.search).get('lang')==='ja';
$('language').onclick=()=>{const url=new URL(location.href);if(ja)url.searchParams.delete('lang');else url.searchParams.set('lang','ja');location.href=url};
if(ja){
  $('language').textContent='EN';$('language').title='English';document.documentElement.lang='ja';
  translate(document.body);
  new MutationObserver(records=>{for(const r of records)for(const node of r.addedNodes)translate(node)}).observe(document.body,{childList:true,subtree:true});
}
const paths={map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',bars:'M4 20V9m7 11V4m7 16v-7M2 20h20',list:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',water:'M2 6q3-3 6 0t6 0 7 0M2 12q3-3 6 0t6 0 7 0M2 18q3-3 6 0t6 0 7 0',hill:'M2 19 10 4l5 9 3-5 5 11zM7 10l3 2 3-2',time:'M3 10a9 9 0 1 1 2 8M3 4v6h6m3-3v6l4 2',focus:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'};
paths.compare='M3 4h7v16H3zM14 4h7v16h-7z';
for(const el of document.querySelectorAll('[data-icon]')) el.insertAdjacentHTML('afterbegin',`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[el.dataset.icon]}"/></svg>`);
const fmt=n=>n.toLocaleString('en-US');
const pct=n=>n==null?'N/A':(n*100).toFixed(2)+'%';
const pp=n=>n==null?'Not estimable':(n>0?'+':'')+n.toFixed(2)+' pp';
const groupName={town:'Town-development',conventional:'Conventional'};
const compass=['N','NE','E','SE','S','SW','W','NW'];
const zones={debris:'Debris flow',landslide:'Landslide',slope:'Steep slope'};
const latlng=r=>[r.coordinates[1],r.coordinates[0]];
const tone=r=>r.flag===null?'blank':r.flag?'high':'low';
const warnings=r=>Object.keys(zones).filter(k=>['warning','special'].includes(r.spatial.zones[k])).map(k=>zones[k]);
const flood=r=>r.flag===null?'Unclassified':r.l2.replace('-','–')+' m';
let mode='flood',selected=null,weight='site',omit='',shift=12,radius=100,activePage='atlas';
let sites,visible,full,map,markers,labels,live,overlay;
let pins=[],reviews={},scope='all',sort='priority',local=true;
const assumptions={town:0,conventional:0};
const states=['Unchecked','Needs follow-up','Reviewed'];
let customs=[],picking=false,threshold=3,extra=[],limit=0,facility=0;
const facilities=[['Wajima Municipal Hospital',37.384102,136.90552,'https://www.navitime.co.jp/poi?spot=01127-00000002534'],['Anamizu General Hospital',37.2335489,136.9094129,'https://mapfan.com/spots/SC3YH,J,T50']];
const dist=(r,f=facilities[facility])=>L.latLng(latlng(r)).distanceTo([f[1],f[2]]);
const distance=r=>(dist(r)/1000).toFixed(2)+' km';
const allSites=()=>[...customs,...sites];
const pinned=()=>pins.map(id=>allSites().find(r=>r.site===id)).filter(Boolean);
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function persist(){
  $('saved').textContent=pins.length||'';
  try{localStorage.setItem('second-ground-v1',JSON.stringify({pins:pins.filter(id=>!id.startsWith('X')),reviews}))}catch{local=false}
}
function pinButton(id){
  const added=pins.includes(id);
  return `<button class="pin" data-pin="${id}" aria-pressed="${added}" ${!added&&pins.length>=4?'disabled':''}>${added?'Remove':pins.length>=4?'4 pinned':'+ Compare'}</button>`;
}
function mapUrl(r){return `https://disaportal.gsi.go.jp/maps/?ll=${latlng(r).join(',')}&z=17&base=pale&ls=flood_l2_6&disp=1`}
function comparePage(){
  const records=pinned();
  $('compare').innerHTML=`<small>FIELD REVIEW · ${records.length} / 4 LOCATIONS</small><h1>Compare sites</h1><p>Choose individual construction points. Flood reports apply to whole complexes, not necessarily to the sampled homes.</p>
  <div class="actions"><select id="addSite" aria-label="Add site to comparison" ${pins.length===4?'disabled':''}><option value="">${pins.length===4?'Remove a site to add another':'+ Add a site'}</option>${sites.filter(r=>!pins.includes(r.site)).map(r=>`<option value="${r.site}">${r.site} · ${r.complex}</option>`).join('')}</select><button id="pairCase">Compare W-44 with W-29</button><button id="clearPins" ${pins.length?'':'disabled'}>Clear</button></div>
  ${!records.length?'<article><h2>Where did flooding occur despite a blank map?</h2><p>Try W-44 and W-29. Both complexes had reported flooding, but only one point has a readable river depth.</p></article>':`<article class="tableWrap"><table><thead><tr><th>Evidence</th>${records.map(r=>`<th>${r.site}<br><span lang="ja">${r.complex}</span><br>${pinButton(r.site)}</th>`).join('')}</tr></thead><tbody>${[
    ['Housing',r=>groupName[r.group]||'Custom · live lookup'],['Original units',r=>r.units??'Not provided'],['Modeled river depth',flood],['Map record',r=>r.flag!==null?'Readable':r.l2==='transparent'?'Transparent':'Unavailable'],
    ['September 2024 flooding',r=>r.custom?'Not assessed':r.report?`Reported · ${r.report.october_units} unit(s) across complex¹`:'Not listed'],['Nearest observed flood pixel',r=>r.custom?'Not assessed':!r.proximity?'At center':r.proximity.nearest_observed_pixel?`~${r.proximity.nearest_observed_pixel.distance_m} m`:'None found within 500 m'],
    ['Straight-line distance',r=>distance(r)],
    ['Sediment warning',r=>warnings(r).join(', ')||(r.site==='W-47'?'Ambiguous':'No clear match')],
    ...[50,100].map(m=>[`${m} m ring`,r=>{const v=r.spatial.rings[m];return `${v.above} ≥3 m / ${v.below} below / ${v.unknown} unknown`}]),
    ['Review status',r=>r.custom?'Not assessed':reviews[r.site]?.status||states[0]],['Sources',r=>`<a target="_blank" rel="noopener" href="${mapUrl(r)}">GSI map ↗</a><br><button class="text" data-open="${r.site}">Inspect site →</button>`]
  ].map(([label,fn])=>`<tr><th>${label}</th>${records.map(r=>`<td>${fn(r)}</td>`).join('')}</tr>`).join('')}</tbody></table></article>
  <p>¹ October report, not additive across points in the same complex. Unknown does not mean dry. Missing tiles may hide closer pixels.</p>`}`;
  for(const r of customs)if(!pins.includes(r.site))$('addSite').add(new Option(`${r.site} · ${r.complex}`,r.site));
  $('compare').insertAdjacentHTML('beforeend',`<div class="actions"><label>Distance to <select id="facility">${facilities.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select></label><a href="${facilities[facility][3]}" target="_blank" rel="noopener">Location source ↗</a></div><p>Approximate straight-line distance to this reference facility only, not travel time, nearest care or availability.</p>`);
  $('facility').value=facility;$('facility').onchange=e=>{facility=+e.target.value;comparePage()};
  $('addSite').onchange=e=>{if(e.target.value){pins.push(e.target.value);persist();comparePage()}};
  $('pairCase').onclick=()=>{pins=['W-44','W-29'];persist();comparePage()};
  $('clearPins').onclick=()=>{pins=[];persist();comparePage()};
}
const tiles={Flood:'01_flood_l2_shinsuishin_data',Landslide:'05_jisuberikeikaikuiki','Debris flow':'05_dosekiryukeikaikuiki','Steep slope':'05_kyukeishakeikaikuiki'};
const layers={};
const tileUrl=k=>`https://disaportaldata.gsi.go.jp/raster/${tiles[k]}/{z}/{x}/{y}.png`;
const palette={
  Flood:{'247,245,169':'<0.5','255,255,179':'<0.3','248,225,166':'0.5-1','255,216,192':'0.5-3','255,183,183':'3-5','255,145,145':'5-10','242,133,201':'10-20','220,122,220':'20+'},
  Landslide:['255,153,0','180,0,40'],'Debris flow':['230,200,50','165,0,33'],'Steep slope':['250,230,0','250,40,0']
};
function setPicking(on){picking=on;$('pickHint').hidden=!on;$('map').style.cursor=on?'crosshair':''}
function customInfo(r){
  return `<p>Flood: ${flood(r)} · ${r.l2==='unavailable'?'Layer unavailable':r.flag===null?'No readable band':'Live snapshot'}</p><p>Sediment: ${warnings(r).join(', ')||'No confirmed match'} · ${Object.values(r.spatial.zones).filter(x=>x==='unavailable').length} layers unavailable.</p>${[50,100].map(m=>{const s=r.spatial.rings[m];return `<p>${m} m: ${s.above} ≥3 m · ${s.below} below · ${s.unknown} unknown</p>`}).join('')}<p>Unknown is not safe. Check local maps. No event record assigned.</p><a href="${mapUrl(r)}" target="_blank" rel="noopener">Official map ↗</a>`;
}
async function investigate(){
  let rows;
  try{rows=readCoordinates($('points').value)}catch(e){$('progress').textContent=e.message;return}
  const cache=new Map(), results=[];
  const controls=['points','upload','examplePoint','pick','runProbe'].map($);
  async function sample(k,lat,lon){
    const {x,y}=map.project([lat,lon],15).floor();
    const url=L.Util.template(tileUrl(k),{z:15,x:Math.floor(x/256),y:Math.floor(y/256)});
    if(!cache.has(url))cache.set(url,(async()=>{
      try{
        const res=await fetch(url,{signal:AbortSignal.timeout(6500),credentials:'omit'});
        if(!res.ok)return null;
        const image=await createImageBitmap(await res.blob());
        if(image.width!==256||image.height!==256){image.close();return null}
        const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
        const context=canvas.getContext('2d',{willReadFrequently:true});context.drawImage(image,0,0);image.close();return context;
      }catch{return null}
    })());
    const ctx=await cache.get(url);if(!ctx)return 'unavailable';
    const [red,g,b,a]=ctx.getImageData(x%256,y%256,1,1).data;
    if(a!==255)return a?'unrecognized':'transparent';
    const rgb=[red,g,b].join(',');
    if(k==='Flood')return palette[k][rgb]||'unrecognized';
    return ['warning','special'][palette[k].indexOf(rgb)]||'unrecognized';
  }
  controls.forEach(el=>el.disabled=true);$('probeResults').innerHTML='';
  try{
    for(const {lat,lon,units} of rows){
      $('progress').textContent=`Checking ${results.length+1} / ${rows.length}…`;
      const [l2,landslide,debris,slope]=await Promise.all(Object.keys(tiles).map(k=>sample(k,lat,lon)));
      const rings={};
      for(const m of [50,100]){
        const bands=await Promise.all(compass.map((_,i)=>sample('Flood',lat+m*Math.cos(i*Math.PI/4)/111000,lon+m*Math.sin(i*Math.PI/4)/(111320*Math.cos(lat*Math.PI/180)))));
        const counts={high:0,low:0,blank:0};bands.forEach(b=>counts[bandColor(b)]++);
        rings[m]={bands,above:counts.high,below:counts.low,unknown:counts.blank};
      }
      results.push({custom:true,site:`X${results.length+1}`,complex:`${lat}, ${lon}`,coordinates:[lon,lat],units,l2,flag:bandColor(l2)==='blank'?null:Number(bandColor(l2)==='high'),spatial:{rings,zones:{landslide,debris,slope},status:'exploratory'}});
    }
    if(selected?.custom)reset();
    customs=results;pins=pins.filter(id=>!id.startsWith('X'));persist();
    const known=customs.filter(r=>r.flag!==null),units=known.reduce((n,r)=>n+r.units,0);
    $('progress').textContent=`${known.length}/${rows.length} centers classified · ≥3 m: ${pct(known.length?known.filter(r=>r.flag).length/known.length:null)} by site · ${pct(units?known.reduce((n,r)=>n+r.units*r.flag,0)/units:null)} by capacity. Approximate offsets; separate from Wajima.`;
    $('probeResults').innerHTML='<button id="customExport">Export these results</button>'+customs.map(r=>`<div class="note"><b>${r.site} · ${r.complex}</b>${customInfo(r)}<div class="actions"><button data-open="${r.site}">Locate</button>${pinButton(r.site)}</div></div>`).join('');
    $('customExport').onclick=()=>download('custom');
  }catch{$('progress').textContent='Lookup failed. Check your connection and try again.'}
  finally{controls.forEach(el=>el.disabled=false)}
}
function setupTools(){
  $('newPoint').onclick=()=>$('probe').showModal();$('runProbe').onclick=investigate;
  $('pick').onclick=()=>{$('probe').close();choose(null);setPicking(true);$('map').scrollIntoView({block:'center'})};
  $('cancelPick').onclick=()=>setPicking(false);
  $('examplePoint').onclick=()=>{$('points').value='37.3780419,136.8839087,91'};
  $('upload').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    $('runProbe').disabled=true;$('points').value='';$('progress').textContent='';
    try{if(file.size>10000){$('progress').textContent='CSV limit: 10 KB';return}$('points').value=await file.text()}
    catch{$('progress').textContent='Could not read this file.'}
    finally{$('runProbe').disabled=false}
  };
  layers.Flood=overlay;
  for(const k of Object.keys(tiles)){
    const layer=layers[k]??=L.tileLayer(tileUrl(k),{maxNativeZoom:17,maxZoom:18,attribution:'MLIT/GSI'});
    layer.setOpacity(.7);
    layer.on('tileerror',()=>{$('layerInfo').textContent='Some tiles unavailable. Blank does not mean safe.'});
    const label=document.createElement('label');label.innerHTML=`<input type="checkbox" data-overlay="${k}">${k}`;
    label.firstChild.onchange=e=>{if(e.target.checked)layer.addTo(map);else layer.remove();legend()};
    $('overlayOptions').append(label);
  }
  $('opacity').oninput=e=>Object.values(layers).forEach(l=>l.setOpacity(e.target.value/100));
  $('reportBtn').onclick=report;
  $('print').onclick=()=>window.print();
  $('copyReport').onclick=async()=>{
    const range=document.createRange();range.selectNodeContents($('paper'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
    try{await navigator.clipboard.writeText($('paper').innerText+'\n'+[...$('paper').querySelectorAll('a')].map(a=>a.href).join('\n'));$('copyReport').textContent='Copied'}catch{$('copyReport').textContent='Selected · Ctrl/Cmd+C'}
  };
}
function report(){
  let title,content;
  if(activePage==='queue'){
    title='Investigation plan';content=`<p>${queueItems().length} complexes · ${$('scope').selectedOptions[0].text} · ${$('sort').selectedOptions[0].text}. Priority for review, not danger.</p>`+queueItems().map((c,i)=>`<section><h2>${i+1}. ${c.name} · ${c.ids.join(', ')}</h2><p>${c.units} original units. ${c.reasons.join('. ')||'Routine check'}. Capacity gap change if omitted: ${pp(c.influence.changePP.capacity)}.</p><p>Next: ${c.historyGap?'Compare the historical record with the original site footprint.':c.missing?'Verify river model extent.':c.mixed?'Confirm coordinates near the threshold.':'Verify site records against the inventory.'}</p></section>`).join('');
  }else if(activePage==='analysis'){
    title='Exposure experiment';content=`<p>By ${weight} · threshold ≥${threshold} m · shift ${$('scenario').selectedOptions[0].text}. Assumed flagged among unknowns: town ${assumptions.town}%, conventional ${assumptions.conventional}%.</p>`;
    const {a,names}=experiment(),s=a.shifts[shift];
    content+=`<p>Excluded: ${names.join(', ')||'None'}</p>`+Object.keys(groupName).map(k=>{const v=a.baseline[k][weight];return `<p>${groupName[k]}: ${v.flagged}/${v.classified} (${pct(v.share)}), ${v.missing} unknown</p>`}).join('')+`<p>Classified gap: ${pp(a.baseline.gapPP[weight])}. Bounds: ${a.baseline.boundsPP[weight].map(pp).join(' to ')}.</p><p>Matched shift (${s.paired} points): ${pp(s.base.gapPP[weight])} → ${pp(s.moved.gapPP[weight])}.</p><p>${escapeText($('whatif').innerText)}</p><p>Gaps are town minus conventional. These are hypothetical scenarios, not confidence intervals.</p>`;
  }else{
    const records=activePage==='compare'?pinned():activePage==='methods'?sites:selected?[selected]:visible;
    title=activePage==='compare'?'Site comparison':'Site evidence';
    content=`<p>${records.length} locations · straight-line distance to ${facilities[facility][0]}, not a route.</p>`+records.map(r=>`<section><h2>${r.site} · ${r.complex}</h2><p>${groupName[r.group]||'Custom point'} · ${r.units??'Unknown'} units · ${latlng(r).join(', ')} · ${distance(r)}</p><p>River flood band: ${flood(r)} (${r.l2}). Sediment: ${warnings(r).join(', ')||'No confirmed match'}. ${r.proximity?.nearest_observed_pixel?'Nearest observed pixel: '+r.proximity.nearest_observed_pixel.distance_m+' m.':''}</p><p>${r.custom?'No historical assessment.':r.report?`October report: ${r.report.october_units} affected unit(s) across this complex, not this specific point. Do not sum across repeat entries.`:'Not listed in October report; not proof of no flooding.'}</p>${[50,100].map(m=>{const v=r.spatial.rings[m];return `<p>${m} m samples: ${v.above} at ≥3 m, ${v.below} below, ${v.unknown} unknown.</p>`}).join('')}<p>Next: ${r.flag===null?'Verify geographic coverage and coordinates.':'Check mapped band against municipal information.'}</p><a href="${mapUrl(r)}">Official map</a></section>`).join('');
  }
  if(activePage==='queue'){
    const items=queueItems();
    content=`<div class="plan">${escapeText(document.querySelector('#queue .plan p').textContent)}</div>`+content;
    items.forEach((c,i)=>{content=content.replace(`${c.ids.join(', ')}</h2>`,`${c.ids.join(', ')}</h2><p>${c.missingUnits} units at unclassified points · ${c.gainPP.toFixed(2)} pp potential narrowing</p>`)});
  }
  if(activePage==='atlas'&&selected&&!selected.custom)content+=checklist(selected);
  $('paper').innerHTML=`<small>SECOND GROUND · ${new Date().toISOString().slice(0,10)} · ${version}</small><h1>${title}</h1>${content}<hr><p>Representative points, not dwelling footprints. Missing data is not zero. October 2024 records describe complexes; maps may postdate the event. No safety, relocation or evacuation advice.</p><h2>Sources</h2>`;
  for(const a of document.querySelectorAll('#methods a'))if(a.href.startsWith('https:'))$('paper').append(a.cloneNode(true),document.createElement('br'));
  $('paper').insertAdjacentHTML('beforeend',`<a href="${facilities[facility][3]}">${facilities[facility][0]}</a>`);
  $('copyReport').textContent='Copy report';$('report').showModal();$('report').scrollTop=0;
}
const cases={'W-44':'Inaya No. 1','W-41-3':'Yamagishi No. 2'};
let snapshot,version,tourStep=-1;
function evidence(html){
  $('evidenceBody').innerHTML=html;
  if(!$('evidence').open)$('evidence').showModal();
  $('evidence').scrollTop=0;
}
function checklist(r){
  const tasks=['Confirm the current municipal conversion plan and parcel footprint.'];
  if(r.flag===null)tasks.push('Check whether the relevant river model covers this point. A blank is not a zero.');
  if(r.report)tasks.push('Locate the affected dwellings in the 2024 damage record and investigate drainage separately.');
  if(r.spatial.status==='mixed'||r.spatial.unknown)tasks.push('Verify the housing footprint against nearby flood boundaries and missing cells.');
  if(warnings(r).length||r.site==='W-47')tasks.push('Check the local sediment designation and its effective date.');
  tasks.push('Confirm accessibility with residents and obtain professional site assessment before any decision.');
  return `<h2>Long-term reuse review · ${r.site}</h2><b>${r.complex} · ${r.units} original units at this point</b><p>${r.group==='town'?'Designed for potential reuse':'Generally intended for removal'}. Actual conversion status unverified.</p>
  <div class="note ${r.report?'alert':''}">River band: ${flood(r)} · Historical flooding: ${r.report?'reported for complex':'not listed'} · ${r.spatial.unknown}/17 unknown samples · ${warnings(r).join(', ')||'No confirmed sediment match'}.</div>
  <h2>Before a decision</h2><ul>${tasks.map(t=>`<li>${t}</li>`).join('')}</ul><p>Research checklist, not an approval, engineering assessment or relocation recommendation.</p>`;
}
function inspect(r){
  const tile=snapshot.sources.find(s=>s.url.endsWith('/'+r.tile+'.png'));
  evidence(checklist(r)+`<details open><summary>Trace the evidence</summary><p>Community point · EPSG:3857 → WGS84<br>${latlng(r).join(', ')} · <a href="https://www.pref.ishikawa.lg.jp/kenju/saigai/documents/241223_okyukasetsu_jishin_1.pdf#page=${r.pdf_page}" target="_blank" rel="noopener">Inventory p. ${r.pdf_page}</a></p>
  <p>L2 maximum river scenario · tile ${r.tile} · pixel ${r.pixel.join(', ')}<br>RGBA: ${r.rgba?.join(', ')||'no tile'} · ${r.l2}<br>Retrieved ${tile.retrieved} · HTTP ${tile.status}</p>
  <a href="${mapUrl(r)}" target="_blank" rel="noopener">Official viewer ↗</a> ${tile.status===200?` · <a href="${tile.url}" target="_blank" rel="noopener">Source tile ↗</a>`:''}
  <p>Snapshot ${version} · Live layers may have changed.</p></details><button id="printReview" class="primary">Prepare report</button>`);
  $('printReview').onclick=()=>{$('evidence').close();report()};
}
function eventView(){
  const items=full.review.filter(c=>c.report).sort((a,b)=>Number(b.historyGap)-Number(a.historyGap));
  evidence(`<h2>After the rain · September 2024</h2><p>Two of five flooded Wajima complexes lack a readable river band at every sampled center. The observations refer to complexes, not individual coordinates.</p>${items.map(c=>`<div class="note ${c.historyGap?'alert':''}"><b>${c.name} · ${c.report.october_units} unit(s) reported</b><div class="actions">${c.ids.map(id=>`<button data-open="${id}">${id} · ${flood(sites.find(r=>r.site===id))} →</button>`).join('')}</div></div>`).join('')}<p>The <a href="https://www.pref.ishikawa.lg.jp/saigai/documents/higaihou_21.pdf#page=10" target="_blank" rel="noopener">October table</a> totals 222 across six complexes including Suzu. The <a href="https://www.pref.ishikawa.lg.jp/kanri/documents/sumai01_1226.pdf#page=3" target="_blank" rel="noopener">later total</a> is 218. No revised breakdown was applied. Different dates, flood mechanisms and spatial scales prevent treating this as an error rate.</p>`);
}
function tour(step){
  const prompts=[
    ['After the headlines','On 1 December 2026, 9,296 people still lived in constructed earthquake housing across Ishikawa. What should planners verify before long-term reuse?','Inspect W-44'],
    ['A blank is not a zero','Inaya had a reported flood. Its center has no readable river band. The two records answer different questions.','Compare counting methods'],
    ['Two ways to count','Count each location once, then give larger sites more weight. The same 30 mapped points tell a different story.','Test Yamagishi No. 2'],
    ['One complex changes the result','Temporarily leave out three points representing 175 homes. Now the two methods disagree. That’s a reason to investigate, not discard, this complex.','Plan five visits'],
    ['From evidence to action','Choose where to check missing data. Potential gains assume every selected unknown can be resolved.','Open visit report']
  ];
  if(step===5){tour(-1);report();return}
  tourStep=step;$('tour').hidden=step<0;
  if(step<0){document.body.style.removeProperty('--tour-height');map.invalidateSize();return}
  const [heading,body,next]=prompts[step];
  $('tour').innerHTML=`<b>${step+1}/5 · ${heading}</b><span>${body}</span>${step?'<button id="prevStep">Back</button>':''}<button id="nextStep">${next} →</button><button aria-label="End tour" id="endTour">×</button>`;
  $('nextStep').onclick=()=>tour(step+1);$('endTour').onclick=()=>tour(-1);
  document.body.style.setProperty('--tour-height',`${$('tour').offsetHeight}px`);
  if(step)$('prevStep').onclick=()=>tour(step-1);
  finding(['overview','inaya','weight','omit','plan'][step]);
  $('nextStep').focus({preventScroll:true});
}
function finding(id){
  if(id==='overview'||id==='inaya'){
    go('atlas');mode='flood';document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));
    Object.values(layers).forEach(layer=>layer.remove());legend();reset();
    if(id==='inaya'){radius=100;choose(sites.find(r=>r.site==='W-44'))}
  }else if(id!=='plan'){
    threshold=3;weight='capacity';shift=12;assumptions.town=0;assumptions.conventional=id==='missing'?30:0;extra=[];omit=id==='omit'?'山岸町第2団地':'';go('analysis');
  }else{limit=5;scope='all';sort='gain';go('queue')}
  window.scrollTo(0,0);
  if(window.innerWidth<=760 && id==='inaya')$('detail').scrollIntoView({block:'start'});
  if(id==='shift'||id==='missing')$(id==='shift'?'scenario':'whatif').closest('article').scrollIntoView({block:'center'});
}
const forReview=r=>r.report && Object.values(r.report.centers).every(b=>['transparent','missing_404','unrecognized'].includes(b));
function key(r){
  if(mode==='history') return r.report?'high':'blank';
  if(mode==='sediment') return warnings(r).length?'purple':'blank';
  return tone(r);
}
function badge(r){
  if(mode==='history') return r.report?'Reported':'Not listed';
  if(mode==='sediment') return warnings(r).join(', ') || (r.site==='W-47'?'Review':'No match');
  return flood(r);
}
function go(target){
  activePage=target;
  document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==target);
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===target));
  window.scrollTo(0,0);
  if(target==='atlas'){map.invalidateSize();draw()}
  if(target==='analysis') analysis();
  if(target==='queue') queue();
  if(target==='compare')comparePage();
  $('export').title={atlas:'Export filtered sites',methods:'Export all sites',compare:'Export compared sites',queue:'Export filtered complexes',analysis:'Export comparison results'}[target];
}
function initMap(){
  map=L.map('map',{zoomControl:false,zoomSnap:1,minZoom:9,maxZoom:18,attributionControl:true,maxBounds:[[37.02,136.51],[37.64,137.34]]});
  map.attributionControl.setPrefix(false);
  const corner=(x,y)=>map.unproject([x*256,y*256],12);
  // Leaflet's default image pane sits ABOVE tiles. Relief is only a low-zoom fallback.
  map.createPane('relief').style.zIndex='150';
  const terrain=L.imageOverlay('terrain.jpg',[corner(3601,1586),corner(3609,1592)],{pane:'relief',className:'relief',attribution:'Terrain: USGS / NOAA · Mapzen'});
  const status=L.control({position:'bottomright'});
  status.onAdd=()=>L.DomUtil.create('button','baseStatus');status.addTo(map);
  const note=status.getContainer();note.hidden=true;note.setAttribute('role','status');
  function fallback(){
    const overview=map.getZoom()<=13;
    if(overview&&!map.hasLayer(terrain))terrain.addTo(map);
    if(!overview)terrain.remove();
    $('map').classList.toggle('streetZoom',!overview);
    updateStatus();
  }
  const failures=new Map();
  function updateStatus(){
    const viewport=map.getPixelBounds();
    let missing=false;
    for(const {x,y,z} of failures.values()){
      if(z===map.getZoom()&&viewport.overlaps(L.bounds([x*256,y*256],[(x+1)*256,(y+1)*256])))missing=true;
    }
    note.hidden=!missing;
    note.textContent=map.getZoom()>13?'Street map incomplete · Retry':'Overview only · Retry map';
  }
  map.attributionControl.addAttribution('<a href="https://github.com/a-masumura/R06-Noto-Peninsula-EQ-temporary-housing">a-masumura</a> · MLIT/GSI · Leaflet');
  live=L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png',{attribution:'<a href="https://maps.gsi.go.jp/development/ichiran.html">国土地理院</a>',opacity:1,maxZoom:18,zIndex:1});
  overlay=L.tileLayer('https://disaportaldata.gsi.go.jp/raster/01_flood_l2_shinsuishin_data/{z}/{x}/{y}.png',{maxNativeZoom:17,maxZoom:18,opacity:.8,attribution:'<a href="https://disaportal.gsi.go.jp/maps/">ハザードマップポータルサイト</a>'});
  markers=L.layerGroup().addTo(map);labels=L.layerGroup().addTo(map);
  map.on('zoomend',()=>{fallback();draw()});
  map.on('moveend resize',positionLabels);
  function positionLabels(){
    const view=map.getContainer().getBoundingClientRect();
    for(const el of map.getContainer().querySelectorAll('.callout,.place,.sea')){
      const rect=el.getBoundingClientRect();
      el.style.visibility=rect.left<view.left+6||rect.right>view.right-6||rect.top<view.top+6||rect.bottom>view.bottom-28?'hidden':'';
    }
    updateStatus();
  }
  map.on('layeradd',e=>{if(labels.hasLayer(e.layer)){cancelAnimationFrame(labels.frame);labels.frame=requestAnimationFrame(positionLabels)}});
  map.on('click',e=>{if(!picking)return choose(null);setPicking(false);$('points').value=`${e.latlng.lat.toFixed(7)},${e.latlng.lng.toFixed(7)}`;$('probe').showModal()});
  L.control.scale({imperial:false,position:'bottomright'}).addTo(map);
  $('plus').onclick=()=>map.zoomIn();$('minus').onclick=()=>map.zoomOut();$('fit').onclick=()=>{choose(null);fit()};
  live.on('tileerror',e=>{
    if(e.coords.z!==map.getZoom())return;
    failures.set(e.tile,e.coords);updateStatus();
  });
  live.on('tileunload tileload',e=>{if(failures.delete(e.tile))updateStatus()});
  L.DomEvent.disableClickPropagation(note);
  note.onclick=()=>{failures.clear();note.hidden=true;live.redraw()};
  map.setView([37.35,136.9],12);live.addTo(map);
  overlay.on('tileerror',()=>{if($('tileNote'))$('tileNote').textContent='Some tiles unavailable. Blank ≠ safe.'});
}
function fit(){
  map.invalidateSize();
  const small=window.innerWidth<=760;
  map.fitBounds((visible.length?visible:sites).map(latlng),{paddingTopLeft:[28,small?70:82],paddingBottomRight:[45,small?100:65],maxZoom:16,animate:false});
}
function draw(){
  if(!visible || activePage!=='atlas')return;
  markers.clearLayers();labels.clearLayers();
  if(selected && mode==='flood'){
    const center=latlng(selected);
    L.circle(center,{radius,color:'#1c424d',weight:1.8,dashArray:'5 5',fillOpacity:.06,interactive:false}).addTo(markers);
    selected.spatial.rings[radius].bands.forEach((band,i)=>{
      const angle=i*Math.PI/4;
      const point=[center[0]+radius*Math.cos(angle)/111000,center[1]+radius*Math.sin(angle)/(111320*Math.cos(center[0]*Math.PI/180))];
      const color=bandColor(band);
      L.circleMarker(point,{radius:5,weight:2,color:'white',fillOpacity:1,fillColor:`var(--${color})`}).bindTooltip(`${compass[i]} · ${band.replace('_',' ')}`).addTo(markers);
    });
  }
  if(map.getZoom()<14){
    for(const [text,lat,lon] of [['Sea of Japan',37.463,136.807],['Wajima',37.418,136.898],['Monzen',37.267,136.766],['Machino',37.454,137.053],['Mitsui',37.299,136.904],['Sosogi',37.492,137.015]]){
      L.marker([lat,lon],{interactive:false,keyboard:false,icon:L.divIcon({className:text==='Sea of Japan'?'sea':'place',html:text,iconSize:[text.length*8,20]})}).addTo(labels);
    }
  }
  const groups=[];
  for(const r of selected?.custom?[selected,...visible]:visible){
    const pixel=map.project(latlng(r));
    const found=groups.find(g=>g[0]!==selected && r!==selected && pixel.distanceTo(map.project(latlng(g[0])))<31);
    if(found) found.push(r);else groups.push([r]);
  }
  for(const group of groups){
    const r=group[0], multi=group.length>1, n=multi?30:18;
    const name=multi?`${group.length} sites · Zoom in`:`${r.site} · ${r.complex} · ${badge(r)}`;
    const marker=L.marker(latlng(r),{title:name,alt:name,zIndexOffset:r===selected?1000:0,icon:L.divIcon({className:'',iconSize:[n,n],html:`<span class="point ${multi?'cluster':key(r)} ${selected===r?'picked':''}">${multi?group.length:''}</span>`})}).addTo(markers);
    marker.getElement().setAttribute('aria-label',name);
    marker.on('click',()=>{if(!multi)return choose(r);choose(null);map.fitBounds(group.map(latlng),{padding:[70,70],maxZoom:18})});
  }
  if(!selected && visible.length===sites.length && map.getZoom()<13.5 && map.getSize().x>635 && map.getSize().y>510){
    for(const [id,name] of Object.entries(cases)){
      const r=sites.find(s=>s.site===id);
      const left=id==='W-44';
      const tag=L.marker(latlng(r),{title:`Open ${id}`,zIndexOffset:1500,icon:L.divIcon({className:'callout '+(left?'west':'east'),html:`<strong>${name}</strong><span>${left?'Flood reported · no band':'Test its influence'}</span>`,iconSize:[166,54],iconAnchor:left?[234,-45]:[-74,-63]})}).addTo(labels);
      tag.on('click',()=>choose(r));
    }
  }
}
function bandColor(band){return ['3-5','5-10','10-20','20+'].includes(band)?'high':['transparent','missing_404','unrecognized','unavailable'].includes(band)?'blank':'low'}
function legend(){
  const items={flood:[['high','3 m or more'],['low','Below 3 m'],['blank','Unclassified']],sediment:[['purple','Warning color'],['blank','No clear match']],history:[['high','Flooding reported'],['blank','Not listed']]}[mode];
  $('legend').innerHTML=`<b>${{flood:'Modeled river depth',history:'September 2024 · complex',sediment:'Sediment warning zones'}[mode]}</b>`+items.map(([c,l])=>`<div><i class="dot ${c}"></i>${l}</div>`).join('')+`<div><i class="dot" style="background:#203d45"></i>Number = grouped sites</div>`+(mode==='flood'?`<label><input id="tiles" type="checkbox" ${map.hasLayer(overlay)?'checked':''}> Show GSI flood layer</label><span id="tileNote" class="muted"></span>`:'');
  if($('tiles'))$('tiles').onchange=e=>{if(e.target.checked)overlay.addTo(map);else overlay.remove();legend()};
  $('legend').insertAdjacentHTML('afterbegin','<button id="toggleKey" aria-expanded="false">Map key +</button>');
  const enabled=Object.keys(layers).filter(k=>map.hasLayer(layers[k]));
  $('legend').insertAdjacentHTML('beforeend',`<button class="text" id="overlays">Manage layers →</button>${enabled.length?`<p>${enabled.join(' · ')}<br>Live overlays · blank ≠ safe</p>`:''}`);
  $('overlays').onclick=()=>{document.querySelectorAll('[data-overlay]').forEach(el=>el.checked=map.hasLayer(layers[el.dataset.overlay]));$('layerDialog').showModal()};
  $('toggleKey').onclick=()=>{const open=$('legend').classList.toggle('open');$('toggleKey').textContent=open?'Map key −':'Map key +';$('toggleKey').setAttribute('aria-expanded',open)};
  $('legend').classList.remove('open');
  if(mode==='history'){
    $('legend').insertAdjacentHTML('beforeend','<button id="floodCases" class="text">Five reported complexes →</button>');$('floodCases').onclick=eventView;
  }
}
function list(){
  $('count').textContent=`${visible.length} of ${sites.length} sites`;
  $('list').innerHTML=visible.map(r=>`<button class="row ${r===selected?'chosen':''}" data-site="${r.site}"><i class="dot ${key(r)}"></i><span><strong>${r.site}</strong><span class="ja" lang="ja">${r.complex}</span><span class="sub">${groupName[r.group]} · ${r.units} units</span></span><span class="tag ${key(r)}">${badge(r)}</span></button>`).join('')||'<p class="filters">No matches. Try a different ID or reset the filters.</p>';
}
function filter(){
  const q=$('query').value.toLowerCase().trim(), d=$('depth').value;
  visible=sites.filter(r=>(!$('type').value||r.group===$('type').value)&&`${r.site} ${r.complex} ${r.site.replace('-','')}`.toLowerCase().includes(q)&&(!d||d===tone(r)||(d==='history'&&r.report)||(d==='mixed'&&r.spatial.status==='mixed')));
  choose(null);fit();draw();$('list').scrollTop=0;
}
function reset(){for(const k of ['query','type','depth'])$(k).value='';filter()}
function choose(r){
  selected=r;list();detail();map.invalidateSize({pan:false});draw();
  if(!r){map.setMaxBounds([[37.02,136.51],[37.64,137.34]]);return}
  const z=16;
    if(r.custom)map.setMaxBounds(null);
  else map.setMaxBounds([[37.02,136.51],[37.64,137.34]]);
  const offset=window.innerWidth>760?[map.getSize().x>700?160:130,0]:[0,0];
  map.setView(map.unproject(map.project(latlng(r),z).add(offset),z),z,{animate:false});
  $('list').querySelector('.chosen')?.scrollIntoView({block:'nearest'});
  if(window.innerWidth<=760)$('map').scrollIntoView({block:'start'});
}
function detail(){
  const r=selected, box=$('detail');box.hidden=!r;if(!r)return;
  const near=r.proximity?.nearest_observed_pixel, ring=r.spatial.rings[radius];
  if(r.custom){
    box.innerHTML=`<div class="between"><small>CUSTOM · EXPLORATORY</small><button id="close" class="close">×</button></div><h2>${r.site}</h2><p>${r.complex}</p>${customInfo(r)}<div class="actions">${pinButton(r.site)}<button data-page="compare">Compare</button></div><button id="backProbe">All custom results</button>`;
    $('close').onclick=()=>{reset();map.setMaxBounds([[37.02,136.51],[37.64,137.34]])};$('backProbe').onclick=()=>$('probe').showModal();return;
  }
  const labels={'transparent':'No color at this point','missing_404':'Tile unavailable','unrecognized':'Ambiguous color'};
  box.innerHTML=`<div class="between"><small>CONSTRUCTION SITE</small><button class="close" aria-label="Close details" id="close">×</button></div><h2>${r.site} · <span lang="ja">${r.complex}</span></h2><p>${groupName[r.group]} · ${r.units} original units</p>
  <div class="actions">${pinButton(r.site)}<button data-page="compare" class="text">View comparison →</button></div>
  <div class="between"><b>River flood depth</b><span class="tag ${tone(r)}">${flood(r)}</span></div><p>${labels[r.l2]||'Maximum-scenario depth at the center.'} ${r.proximity?(near?`Nearest observed colored pixel: ${near.distance_m} m.`:'No mapped pixel found within 500 m.')+' Missing tiles may hide closer pixels.':''}</p>
  <div class="note ${r.report?'alert':''}"><b>September 2024 · ${r.report?'Flood reported':'Not listed'}</b><p>${r.report?`October report: ${r.report.october_units} unit${r.report.october_units===1?'':'s'} with above-floor flooding across this complex, not necessarily at this point.`:'Not in the checked damage table. This does not prove no flooding.'}</p>${r.report?'<a href="https://www.pref.ishikawa.lg.jp/saigai/documents/higaihou_21.pdf#page=10" target="_blank" rel="noopener">October record ↗</a>':''}</div>
  <details><summary>Review this site · ${reviews[r.site]?.status||states[0]}</summary><select id="reviewState" aria-label="Site review status">${states.map(s=>`<option>${s}</option>`).join('')}</select><textarea id="notes" maxlength="500" aria-label="Site notes" placeholder="What needs checking? No personal data."></textarea><p id="storage"></p></details>
  <hr><b>Sediment warnings</b><p>${warnings(r).join(', ') || (r.site==='W-47'?'Ambiguous debris-flow pixel. Check at higher zoom.':'No clear warning match. Not a safety finding.')}</p>
  <div class="between"><b>Nearby flood samples</b><select id="radius" aria-label="Sampling radius"><option ${radius===50?'selected':''} value="50">50 m</option><option ${radius===100?'selected':''} value="100">100 m</option></select></div>
  <div class="ring">${ring.bands.map((b,i)=>`<span title="${b}">${compass[i]}<i class="dot ${['3-5','5-10','10-20','20+'].includes(b)?'high':['transparent','missing_404','unrecognized'].includes(b)?'blank':'low'}"></i></span>`).join('')}</div>
  <p>${ring.above} at ≥3 m · ${ring.below} below · ${ring.unknown} unknown</p><p class="directions">${ring.bands.map((b,i)=>`${compass[i]}: ${bandColor(b)==='blank'?'unknown':b+' m'}`).join(' · ')}</p>
  <a target="_blank" rel="noopener" href="${mapUrl(r)}">Check official map ↗</a><button id="impact" class="primary">Test removing this complex →</button>`;
  box.querySelector('.note').insertAdjacentHTML('afterend','<button class="reviewBtn" id="checklist">Long-term reuse review & sources →</button>');
  $('checklist').onclick=()=>inspect(r);
  box.querySelector('.ring').innerHTML=ring.bands.map((b,i)=>`<button data-bearing="${i}" aria-label="${compass[i]}: ${b}">${compass[i]}<i class="dot ${bandColor(b)}"></i></button>`).join('');
  box.querySelectorAll('[data-bearing]').forEach(btn=>btn.onclick=()=>{
    const i=Number(btn.dataset.bearing),angle=i*Math.PI/4,[lat,lon]=latlng(r);
    const point=[lat+radius*Math.cos(angle)/111000,lon+radius*Math.sin(angle)/(111320*Math.cos(lat*Math.PI/180))];
    evidence(`<h2>${r.site} · ${radius} m ${compass[i]}</h2><p>Stored WGS84 geodesic sample: ${ring.bands[i]} · center: ${flood(r)}</p><p>Display position ≈ ${point.map(v=>v.toFixed(6)).join(', ')}. The map marker is approximate; the classification comes from the saved sample, not the displayed basemap.</p><a href="${mapUrl({coordinates:point.reverse()})}" target="_blank" rel="noopener">Check nearby area ↗</a>`);
  });
  $('reviewState').value=reviews[r.site]?.status||states[0];$('notes').value=reviews[r.site]?.note||'';
  const storage=()=>{$('storage').textContent=local?'Saved in this browser only. Export from Explorer to keep notes.':'Session only. Export before leaving.'};storage();
  $('notes').oninput=$('reviewState').onchange=()=>{
    reviews[r.site]={status:$('reviewState').value,note:$('notes').value};persist();storage();
    box.querySelector('summary').textContent='Review this site · '+$('reviewState').value;
  };
  $('close').onclick=()=>{choose(null);if(window.innerWidth<=760)window.scrollTo(0,0)};
  $('radius').onchange=e=>{radius=+e.target.value;draw();detail();$('radius').focus()};
  $('impact').onclick=()=>{omit=r.complex;extra=[];threshold=3;weight='capacity';go('analysis')};box.scrollTop=0;
}
function experiment(){
  const excluded=omit==='area'?full.review.filter(c=>c.name.startsWith('山岸町')).map(c=>c.name):omit?[omit]:[];
  const names=[...new Set([...excluded,...extra])];
  const rows=thresholdRows(sites,threshold);
  return {names,all:analyze(rows),a:analyze(rows.filter(r=>!names.includes(r.complex)))};
}
function scenarioCode(){
  return [version,threshold,weight,shift,assumptions.town,assumptions.conventional,
    full.review.filter(c=>experimentNames.has(c.name)).map(c=>c.ids[0]).join(',')].join('|');
}
let experimentNames=new Set();
function restoreCode(code){
  const [v,t,m,s,u,w,ids,...rest]=code.split('|');
  const list=ids?ids.split(','):[];
  const cuts=list.map(id=>full.review.find(c=>c.ids[0]===id)?.name);
  if(rest.length||ids===undefined||v!==version||!['site','capacity'].includes(m)||!['0.5','3','5'].includes(t)||
    ![s,u,w].every(n=>/^\d+$/.test(n)&&+n<=100)||+s>15||cuts.includes(undefined)||
    !['town','conventional'].every(g=>sites.some(r=>r.group===g&&r.flag!==null&&!cuts.includes(r.complex)))){
    evidence('<h2>Cannot load scenario</h2><p>Invalid settings or a different dataset version. The current results have not changed.</p>');return;
  }
  threshold=+t;weight=m;shift=+s;assumptions.town=+u;assumptions.conventional=+w;
  omit='';extra=[...new Set(cuts)];go('analysis');
}
function explainGap(b,names){
  const {site,capacity}=b.gapPP;
  const direction=n=>Math.abs(n)<1e-9?'Equal shares':n>0?'Town-development higher':'Conventional higher';
  const t=b.town,c=b.conventional;
  const opposite=site*capacity<0;
  const heading=!t.site.flagged&&!c.site.flagged?'No classified center reaches this depth. That does not establish safety.':opposite?'The two methods point in opposite directions':Math.abs(site-capacity)<1e-9?'Both methods give the same gap':`Counting homes ${Math.abs(capacity)<Math.abs(site)?'narrows':'widens'} the gap by ${Math.abs(Math.abs(site)-Math.abs(capacity)).toFixed(2)} percentage points`;
  const selection=names.length===1&&names[0]==='山岸町第2団地'?'Without Yamagishi No. 2':names.length?`After excluding ${names.length} complexes`:'All complexes included';
  const why=opposite?`At or above ${threshold} m: ${t.site.flagged} of ${t.site.classified} town-development sites (${fmt(t.capacity.flagged)} of ${fmt(t.capacity.classified)} units) versus ${c.site.flagged} of ${c.site.classified} conventional sites (${fmt(c.capacity.flagged)} of ${fmt(c.capacity.classified)} units). The groups switch places because sites vary in size.`:'Each location counts once by site. By capacity, a location with 100 homes has ten times the weight of one with 10 homes.';
  const cards=['site','capacity'].map(k=>`<button data-weight="${k}" aria-pressed="${weight===k}"><span>${k==='site'?'By site':'By capacity'}</span><strong>${pp(b.gapPP[k])}</strong><span>${direction(b.gapPP[k])}</span></button>`).join('');
  return `<div class="interpret" aria-live="polite"><small>${selection} · ≥ ${threshold} m</small><h2>${heading}</h2><div class="gapCards">${cards}</div><p>${why}</p><p class="muted">${t.site.classified+c.site.classified} sites with a mapped depth · ${t.site.missing+c.site.missing} unknown, excluded from both calculations.</p></div>`;
}
function researchTools(a,all,names){
  experimentNames=new Set(names);
  const b=a.baseline, m=weight;
  const ordered=a.review.slice().sort((x,y)=>Math.abs(y.influence.changePP[m])-Math.abs(x.influence.changePP[m]));
  const scale=Math.max(1,...ordered.map(c=>Math.abs(c.influence.changePP[m])));
  const swing=c=>{
    const d=c.influence.changePP[m];
    return `<button class="swing" data-omit-id="${c.ids[0]}" ${d==null?'disabled':''}><span lang="ja">${c.name}</span><span class="track"><i style="${d<0?'right':'left'}:50%;width:${Math.abs(d)/scale*50}%;background:${d<0?'#bd512e':'#00796f'}"></i></span><em>${pp(d)}</em></button>`;
  };
  const same=x=>100*(['town','conventional'].map(k=>{const v=b[k][m];return (v.flagged+x*v.missing)/v.total}).reduce((a,b)=>a-b));
  const reversals=ordered.filter(c=>c.influence.result.gapPP[m]*b.gapPP[m]<0);
  $('analysis').querySelector('article').insertAdjacentHTML('afterend',`<article><h2>Which complexes change the conclusion?</h2><p>Remove one additional complex at a time. The bars show how much the ${m} gap moves, not danger. Select a row to apply that exclusion.</p><div class="note">${reversals.length} of ${ordered.length} omissions reverse the sign. ${reversals.slice(0,2).map(c=>`${c.name}: ${pp(c.influence.result.gapPP[m])}`).join(' · ')}</div><div class="robust">${ordered.map(swing).join('')}</div></article>`);
  $('analysis').querySelector('h1').insertAdjacentHTML('afterend',explainGap(b,names));
  if(names.length)$('analysis').querySelector('.interpret').insertAdjacentHTML('beforeend',`<p><b>${m==='site'?'Site':'Capacity'} gap: ${pp(all.baseline.gapPP[m])} → ${pp(b.gapPP[m])}.</b> ${b.gapPP[m]*all.baseline.gapPP[m]<0?'The higher share switches groups. ':''}This tests how much the result depends on the excluded data, not whether those records should be removed.</p>`);
  $('analysis').querySelector('article .note').insertAdjacentHTML('beforeend',`<p>${b.boundsPP[m][0]<0&&b.boundsPP[m][1]>0?'Unclassified points could reverse which group has the larger share.':'The extremes do not span both signs.'}</p>`);
  $('whatif').insertAdjacentHTML('afterend',`<p>Classified only: ${pp(b.gapPP[m])}<br>All unknowns below: ${pp(same(0))}<br>All unknowns at or above: ${pp(same(1))}</p>`);
  $('analysis').insertAdjacentHTML('beforeend',`<article><h2>Reproduce this experiment</h2><p>Dataset ${version}. Save locally or share a link with these settings only. Notes and custom pins are never shared.</p><div class="toolsRow"><input id="saveName" maxlength="50" placeholder="Scenario name" aria-label="Scenario name"><button id="store">Save scenario</button><button id="share">Share link</button></div><input id="shareURL" readonly hidden aria-label="Experiment URL"><div id="stored"></div></article>`);
  $('share').onclick=()=>{
    const url=new URL(location.href);url.hash='experiment='+encodeURIComponent(scenarioCode());
    $('shareURL').hidden=false;$('shareURL').value=url.href;$('shareURL').select();
  };
  let saved=[];
  try{saved=JSON.parse(localStorage.getItem('sg-experiments')||'[]').filter(x=>typeof x.name==='string'&&typeof x.code==='string')}catch{saved=[]}
  function show(){
    $('stored').innerHTML=saved.map((item,i)=>`<div class="between"><button class="text" data-load="${i}">${escapeText(item.name)}</button><span>${escapeText(item.summary)}</span><button data-delete="${i}">Delete</button></div>`).join('');
  }
  function write(){
    try{localStorage.setItem('sg-experiments',JSON.stringify(saved));show()}catch{$('stored').textContent='Storage blocked. Use Share link instead.'}
  }
  $('store').onclick=()=>{saved.unshift({name:$('saveName').value.trim()||`Experiment ${saved.length+1}`,code:scenarioCode(),summary:`${m} ≥${threshold} m · ${pp(b.gapPP[m])}`});write()};
  $('stored').onclick=e=>{const d=e.target.dataset;if(d.load!==undefined)restoreCode(saved[d.load].code);if(d.delete!==undefined){saved.splice(+d.delete,1);write()}};
  show();
}
function analysis(){
  const {a,all,names}=experiment();
  const b=a.baseline,s=a.shifts[shift],m=weight;
  $('analysis').innerHTML=`<small>WAJIMA · ${a.review.length} COMPLEXES · INDEPENDENT OF EXPLORER FILTERS</small><h1>Does counting homes change the picture?</h1><p>We subtract the conventional share from the town-development share. The difference is in <b>percentage points (pp)</b>. A minus sign means the conventional share is higher.</p>
  <article><div class="between"><h2>Exposure comparison</h2><div class="segmented"><button data-weight="site" class="${m==='site'?'active':''}">By site</button><button data-weight="capacity" class="${m==='capacity'?'active':''}">By capacity</button></div></div>
  <p>${m==='site'?`What share of locations have a modeled depth of at least ${threshold} m at the sampled point? Every site counts once.`:`What share of original dwellings belong to locations with a modeled depth of at least ${threshold} m? This counts housing capacity, not people or flooded homes.`}</p>
  <label for="omit">Temporarily exclude a complex to test its influence</label><select id="omit"><option value="">Keep all locations</option><option value="area">Exclude all Yamagishi</option>${full.review.map(c=>`<option value="${c.name}">${c.ids.join(', ')} · ${c.name}</option>`).join('')}</select>
  ${['town','conventional'].map(k=>{let v=b[k][m];return `<div class="between"><div><b>${groupName[k]}</b><div class="muted">${fmt(v.flagged)} of ${fmt(v.classified)} classified ${m==='site'?'points':'units'} · ${fmt(v.missing)} unknown</div></div><span class="metric">${pct(v.share)}</span></div><div class="bar"><span style="width:${v.share*100}%"></span></div>`}).join('')}
  <div class="note"></div><details><summary>How should I read these numbers?</summary><p>A site is one mapped construction location. A complex can include several sites. Town-development housing was intended for possible long-term use; conventional housing generally for removal.</p><p>A threshold of ${threshold} m includes the bands starting at ${threshold} m or deeper. A reading applies to a representative point, not every building. A higher share does not establish that a housing type causes flooding or is generally more vulnerable.</p><p>For planning, count sites to understand how widespread a classification is. Count capacity to see how many original units are associated with those points. Use both when developments vary in size.</p></details><button class="text" id="example">${names.length?'Restore all locations':'Try excluding Yamagishi No. 2'} →</button></article>
  <article><h2>Test a location shift</h2><p>Move every point in the same direction. Only locations with a readable depth at both positions enter this comparison.</p><select id="scenario" aria-label="Offset scenario">${a.shifts.map((v,i)=>`<option value="${i}">${v.radius} m · ${compass[v.bearing/45]}</option>`).join('')}</select><p>${s.paired} matched points · ${s.excluded} excluded · ${s.up} moved above or to 3 m · ${s.down} moved below</p><b>Matched gap: ${pp(s.base.gapPP[m])} → ${pp(s.moved.gapPP[m])}</b><p>Hypothetical displacement, not evidence of actual coordinate error.</p></article>`;
  $('omit').value=omit;$('scenario').value=shift;
  $('analysis').querySelector('article').insertAdjacentHTML('afterbegin',`<div class="gridTools"><label>Depth threshold <select id="threshold">${[0.5,3,5].map(t=>`<option value="${t}">≥ ${t} m</option>`).join('')}</select></label><button class="chip" id="restore">Reset experiment</button></div>`);
  $('threshold').value=threshold;$('threshold').onchange=e=>{threshold=+e.target.value;analysis()};
  $('restore').onclick=()=>{extra=[];omit='';threshold=3;weight='site';shift=12;assumptions.town=assumptions.conventional=0;analysis()};
  $('omit').insertAdjacentHTML('afterend',`<details><summary>Exclude additional complexes (${extra.length})</summary><div class="cut">${full.review.map((c,i)=>`<label class="check"><input type="checkbox" data-cut="${i}" ${extra.includes(c.name)?'checked':''}>${c.name} · ${c.units}</label>`).join('')}</div><button class="chip" id="applyCuts">Apply exclusions</button><p id="cutError"></p></details>`);
  $('applyCuts').onclick=()=>{const previous=extra;extra=[...document.querySelectorAll('[data-cut]:checked')].map(e=>full.review[e.dataset.cut].name);const b=experiment().a.baseline;if(!b.town.site.classified||!b.conventional.site.classified){extra=previous;$('cutError').textContent='Keep classified sites in both groups.';return}analysis()};
  $('analysis').querySelector('article .note').innerHTML=`<b>${pct(b.town[m].share)} − ${pct(b.conventional[m].share)} ≈ ${pp(b.gapPP[m])}</b><p>With the missing values included, the gap could range from ${b.boundsPP[m].map(pp).join(' to ')}. These are extremes, not predictions: assign all unknowns in one group above the threshold and all in the other below, then swap.</p>Excluded: ${names.join(', ')||'None'}.`;
  const shiftCard=$('analysis').querySelector('article:last-child');
  shiftCard.querySelectorAll('p').forEach(p=>p.textContent=p.textContent.replaceAll(/\b3 m/g,threshold+' m'));
  shiftCard.querySelector('b').insertAdjacentHTML('afterend',`<p>Left: original coordinates. Right: the same ${s.paired} points shifted ${s.radius} m ${compass[s.bearing/45]}. ${s.base.gapPP[m]==null?'A group has no comparable data.':s.base.gapPP[m]*s.moved.gapPP[m]<0?'The higher share switches groups.':'Use this matched starting value, not the overall gap above.'}</p>`);
  $('analysis').insertAdjacentHTML('beforeend',`<article><h2>What if the blanks were known?</h2><p>Assume a share of unclassified ${m==='site'?'points':'housing capacity'} meets the 3 m threshold. This hypothetical calculation includes all ${omit?'remaining ':''}${m==='site'?'sites':'units'} and never changes the data.</p>${Object.keys(assumptions).map(k=>`<label for="${k}">${groupName[k]} · ${fmt(b[k][m].missing)} unknown · <output id="${k}Val"></output></label><input type="range" min="0" max="100" id="${k}" value="${assumptions[k]}">`).join('')}<div class="note" id="whatif" aria-live="polite"></div><p>Scenario shares are continuous assumptions, not assignments to specific sites or probabilities.</p></article>`);
  function update(){
    const [town,conventional]=Object.keys(assumptions).map(k=>{
      const v=b[k][m];assumptions[k]=+$(k).value;$(k+'Val').value=assumptions[k]+'%';
      return (v.flagged+v.missing*assumptions[k]/100)/v.total;
    });
    $('whatif').innerHTML=`<b>Scenario gap: ${pp(100*(town-conventional))}</b><br>Town-development ${pct(town)} · Conventional ${pct(conventional)}. ${all.baseline.gapPP[m]*(town-conventional)<0?'The comparison reverses relative to the full classified baseline.':''}`;
  }
  $('town').oninput=$('conventional').oninput=update;update();
  $('analysis').lastElementChild.querySelector('p').textContent=$('analysis').lastElementChild.querySelector('p').textContent.replace('3 m',threshold+' m');
  $('example').onclick=()=>{extra=[];if(!names.length)weight='capacity';omit=names.length?'':'山岸町第2団地';analysis();window.scrollTo(0,0)};
  $('omit').onchange=e=>{extra=[];omit=e.target.value;analysis()};$('scenario').onchange=e=>{shift=+e.target.value;analysis()};
  researchTools(a,all,names);
}
function queueItems(){
  const items=full.review.filter(c=>scope==='all'||(scope==='gap'&&c.historyGap)||(scope==='mixed'&&c.mixed)||(scope==='missing'&&c.missing)||c.ids.some(id=>(reviews[id]?.status||states[0])===scope));
  if(sort==='units')items.sort((a,b)=>b.units-a.units);
  if(sort==='impact')items.sort((a,b)=>Math.abs(b.influence.changePP.capacity)-Math.abs(a.influence.changePP.capacity));
  if(sort==='missing')items.sort((a,b)=>b.missing-a.missing);
  if(sort==='mixed')items.sort((a,b)=>b.mixed-a.mixed);
  if(sort==='access')items.sort((a,b)=>complexDistance(b)-complexDistance(a));
  if(sort==='gain')return items.filter(c=>c.gainPP>0).sort((a,b)=>b.gainPP-a.gainPP).slice(0,limit||44);
  return limit?items.slice(0,limit):items;
}
const complexDistance=c=>Math.max(...c.ids.map(id=>dist(sites.find(r=>r.site===id),facilities[0])));
function queue(){
  $('queue').innerHTML=`<small>WAJIMA · ALL ${full.review.length} COMPLEXES</small><h1>Review queue</h1><p>Check these records first. This is not a ranking of danger. Documented flooding without a readable band comes first, then missing centers, mixed samples and influence on the capacity gap.</p><article><h2>${full.history.noBand} of ${full.history.complexes} complexes with reported flooding lack a readable center band</h2></article>`;
  const article=document.querySelector('#queue article');
  article.insertAdjacentHTML('beforebegin',`<div class="actions"><select id="scope" aria-label="Review filter"><option value="all">All complexes</option><option value="gap">Reported flood, blank map</option><option value="missing">Missing centers</option><option value="mixed">Mixed samples</option>${states.map(s=>`<option>${s}</option>`).join('')}</select><select id="sort" aria-label="Review sort"><option value="priority">Review order</option><option value="units">Most units</option><option value="impact">Largest influence</option></select></div>`);
  $('sort').insertAdjacentHTML('beforeend','<option value="missing">Most unknown centers</option><option value="mixed">Most mixed samples</option><option value="access">Farthest from Wajima hospital</option>');
  $('sort').add(new Option('Maximize uncertainty reduction','gain'));
  $('scope').value=scope;$('sort').value=sort;
  $('sort').insertAdjacentHTML('afterend',`<label>Visit budget <input id="budget" type="number" min="1" max="44" required value="${limit||5}"></label><button class="primary" id="allocate">Plan visits</button><button class="chip" id="five">Top 5</button>`);
  $('allocate').onclick=()=>{if(!$('budget').value||!$('budget').reportValidity())return;limit=+$('budget').value;queue()};$('five').onclick=()=>{limit=5;queue()};
  const items=queueItems();
  if(sort==='gain')$('queue').querySelector('p').textContent='Prioritize the largest reductions in missing-data uncertainty, not the highest danger. Only complexes with unknown centers are eligible.';
  const gain=items.reduce((n,c)=>n+c.gainPP,0), width=full.baseline.boundsPP.capacity[1]-full.baseline.boundsPP.capacity[0];
  article.insertAdjacentHTML('beforebegin',`<div class="plan"><b>${fmt(items.reduce((n,c)=>n+c.missingUnits,0))} units at unclassified points</b><p>If every selected unknown were resolved, the capacity gap range could narrow by <strong>${gain.toFixed(2)} pp</strong> (${width.toFixed(2)} → ${Math.max(0,width-gain).toFixed(2)} pp wide). One equal-cost visit per complex. This is potential, not guaranteed.</p><button id="optimize" class="primary">Optimize ${limit||5} visits</button> <button class="chip" id="allVisits">Reset plan</button></div>`);
  $('optimize').onclick=()=>{if(!$('budget').reportValidity())return;limit=+$('budget').value||5;sort='gain';queue()};
  $('budget').value=limit||5;$('budget').oninput=()=>{$('optimize').textContent=`Optimize ${$('budget').value} visits`};
  $('allVisits').onclick=()=>{limit=0;sort='priority';scope='all';queue()};
  article.insertAdjacentHTML('beforeend',`<p>${items.length} matching complexes · Select a site to view or add notes.</p>${items.map((c,i)=>`<div class="queueRow"><span>${i+1}</span><div><b>${c.name}</b>${c.units} units · ${c.ids.length} point${c.ids.length===1?'':'s'}</div><div class="reason">${c.reasons.join('. ')||'Routine check'}.<div class="muted">Gap change if omitted: ${pp(c.influence.changePP.capacity)}</div></div><div>${c.ids.map(id=>`<button data-open="${id}">${id} · ${reviews[id]?.status||states[0]} →</button>`).join('')}</div></div>`).join('')}`);
  $('scope').onchange=e=>{scope=e.target.value;queue()};$('sort').onchange=e=>{sort=e.target.value;queue()};
  article.insertAdjacentHTML('afterbegin',`<div class="note"><b>${items.length} complexes · ${fmt(items.reduce((n,c)=>n+c.units,0))} original units</b><p>${$('sort').selectedOptions[0].text} · ${items.filter(c=>c.historyGap).length} historical gaps · ${items.reduce((n,c)=>n+c.missing,0)} unknown centers. One visit per complex. Export CSV or open Report to share.</p></div>`);
  if(sort==='access')article.querySelectorAll('.reason').forEach((el,i)=>el.prepend(`${(complexDistance(items[i])/1000).toFixed(2)} km straight-line to Wajima hospital (farthest point). `));
  article.querySelectorAll('.reason').forEach((el,i)=>el.insertAdjacentHTML('beforeend',`<div class="gain">${items[i].missingUnits} unclassified units · ${items[i].gainPP.toFixed(2)} pp potential</div>`));
  article.insertAdjacentHTML('afterbegin','<button class="text" id="eventList">Compare historical flood records →</button>');$('eventList').onclick=eventView;
}
function download(view){
  let data;
  if(view==='custom')data=[['id','lat','lon','units','flood','landslide','debris','slope','above_50','unknown_50','above_100','unknown_100'],...customs.map(r=>[r.site,...latlng(r),r.units,r.l2,...Object.values(r.spatial.zones),...[50,100].flatMap(m=>[r.spatial.rings[m].above,r.spatial.rings[m].unknown])])];
  else if(activePage==='queue')data=[['order','complex','point_ids','units','reasons','capacity_gap_change_pp','review_status'],...queueItems().map((c,i)=>[i+1,c.name,c.ids.join(';'),c.units,c.reasons.join('; '),c.influence.changePP.capacity,c.ids.map(id=>`${id}: ${reviews[id]?.status||states[0]}`).join('; ')])];
  else if(activePage==='analysis'){
    const {a,names}=experiment(),s=a.shifts[shift],omit=names.join('; ');
    data=[['excluded_complex','weighting','scenario','group','flagged_or_assumed','denominator','unknown_before_assumption','gap_pp'],...Object.entries({center:a.baseline,matched:s.base,[`${s.radius}m ${s.bearing}deg`]:s.moved}).flatMap(([k,b])=>['town','conventional'].map(g=>{let v=b[g][weight];return [omit,weight,k,g,v.flagged,v.classified,v.missing,b.gapPP[weight]]}))];
    const shares=['town','conventional'].map(g=>{const v=a.baseline[g][weight];return (v.flagged+assumptions[g]*v.missing/100)/v.total});
    for(const g of ['town','conventional']){
      const v=a.baseline[g][weight];const n=v.flagged+assumptions[g]*v.missing/100;
      data.push([omit,weight,`assume ${assumptions[g]}% of unknowns flagged`,g,n,v.total,v.missing,100*(shares[0]-shares[1])]);
    }
  }else data=[['id','complex','type','original_units','longitude','latitude','modeled_depth_m','october_2024_complex_report','sensitivity','sediment_matches','review','notes','official_map'],...(activePage==='methods'?sites:activePage==='compare'?pinned():visible).map(r=>[r.site,r.complex,r.group||'custom',r.units,...r.coordinates,r.l2,r.custom?'not assessed':r.report?'listed':'not listed',r.spatial.status,warnings(r).join(';')||(r.site==='W-47'?'ambiguous':'no confirmed match'),r.custom?'not assessed':reviews[r.site]?.status||states[0],reviews[r.site]?.note||'',mapUrl(r)])];
  if(activePage==='analysis')data.forEach((row,i)=>row.push(i?threshold:'threshold_m'));
  if(activePage==='queue')data.forEach((row,i)=>row.push(i?sort:'priority',i?scope:'filter',i?(complexDistance(queueItems()[i-1])/1000).toFixed(2):'farthest_wajima_hospital_km'));
  if(activePage==='queue'){
    const list=queueItems();data.forEach((row,i)=>row.push(...(i?[list[i-1].missingUnits,list[i-1].gainPP]:['unknown_capacity','potential_narrowing_pp'])));
  }
  const value=data.map(row=>row.map(v=>{
    const prefix=typeof v==='string' && /^\s*[=+@-]/.test(v)?"'":'';
    return '"'+prefix+String(v??'').replaceAll('"','""')+'"';
  }).join(',')).join('\r\n');
  const file=`wajima-${view==='custom'?'custom':activePage}.csv`;
  let current=value,filename=file;
  function showFormat(format){
    $('preview').value=current;$('csvInfo').textContent=`${filename} · ${data.length-1} records`;
    $('csvTitle').textContent='Export '+format;$('copy').textContent='Copy '+format;
    $('saveFile').textContent='Download '+format;$('preview').setAttribute('aria-label',format+' data');
    $('feedback').textContent='';
  }
  showFormat('CSV');
  $('gis')?.remove();
  if(activePage==='atlas'&&view!=='custom'){
    $('saveFile').insertAdjacentHTML('afterend','<button class="chip" id="gis">GeoJSON</button>');
    $('gis').onclick=()=>{
      const ids=new Set(visible.map(r=>r.site));
      if(filename!==file){current=value;filename=file;showFormat('CSV');$('gis').textContent='GeoJSON';return}
      const output={type:'FeatureCollection',version,attribution:'a-masumura CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ https://github.com/a-masumura/R06-Noto-Peninsula-EQ-temporary-housing/tree/791165862f4748e926387937b6ddc317a5ca0bc5, filtered and reprojected by Second Ground; MLIT/GSI hazard portal https://disaportal.gsi.go.jp/maps/. Null flag = unclassified. 1 = modeled depth at least 3 m.',features:snapshot.features.filter(f=>ids.has(f.id))};
      current=JSON.stringify(output,null,2);filename='wajima-selection.geojson';showFormat('GeoJSON');$('gis').textContent='CSV';
    };
  }
  $('feedback').textContent='';$('csv').showModal();
  $('copy').onclick=async()=>{
    $('preview').focus();$('preview').select();
    try{await navigator.clipboard.writeText($('preview').value);$('feedback').textContent='Copied to clipboard.'}
    catch{$('feedback').textContent='Text selected. Press Ctrl+C or ⌘C, or use the Copy menu.'}
  };
  $('saveFile').onclick=()=>{
    const blob=filename===file?new Blob(['\ufeff',value],{type:'text/csv;charset=utf-8'}):new Blob([current],{type:'application/geo+json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    $('feedback').textContent='Download requested. If nothing happens, use Copy.';
  };
}
async function init(){
  const [geo,s,h]=await Promise.all(['wajima.geojson','sensitivity.json','history.json'].map(async (url,i)=>{const res=await fetch(url);if(!res.ok)throw Error(url);return i?res.json():res.arrayBuffer()}));
  sites=await loadSites(geo,s,h);full=analyze(sites);snapshot=JSON.parse(new TextDecoder().decode(geo));version=s.input_sha256.slice(0,12);
  try{
    const saved=JSON.parse(localStorage.getItem('second-ground-v1')||'{}');
    pins=[...new Set(saved.pins||[])].filter(id=>sites.some(r=>r.site===id)).slice(0,4);
    for(const r of sites){const entry=saved.reviews?.[r.site];if(states.includes(entry?.status)&&typeof entry.note==='string')reviews[r.site]=entry}
  }catch{local=false}
  persist();
  sites.sort((a,b)=>Number(forReview(b)||false)-Number(forReview(a)||false)||b.units-a.units||a.site.localeCompare(b.site));
  $('totals').textContent=`${sites.length} sites · ${full.review.length} complexes · ${fmt(sites.reduce((n,r)=>n+r.units,0))} units`;
  $('loading').hidden=true;document.querySelector('main').hidden=false;
  initMap();filter();legend();setupTools();
  $('startTour').onclick=()=>tour(0);$('eventView').onclick=eventView;
  function shared(){
    const params=new URLSearchParams(location.hash.slice(1));
    if(params.has('experiment'))restoreCode(params.get('experiment'));
    else if(location.hash==='#research'){tour(-1);go('methods')}
    else if([...document.querySelectorAll('[data-finding]')].some(b=>b.dataset.finding===params.get('finding'))){tour(-1);finding(params.get('finding'))}
  }
  window.addEventListener('hashchange',shared);shared();
  $('query').oninput=filter;$('type').onchange=filter;$('depth').onchange=filter;$('reset').onclick=reset;$('export').onclick=download;
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const d=b.dataset;
    if(d.pin){
      pins=pins.includes(d.pin)?pins.filter(id=>id!==d.pin):[...pins,d.pin].slice(0,4);
      persist();if(activePage==='compare')comparePage();else document.querySelectorAll('[data-pin]').forEach(el=>el.outerHTML=pinButton(el.dataset.pin));
    }
    if(d.page){tour(-1);go(d.page)}
    if(d.finding){tour(-1);finding(d.finding)}
    if(d.omitId){extra.push(sites.find(r=>r.site===d.omitId).complex);const b=experiment().a.baseline;if(!b.town.site.classified||!b.conventional.site.classified){extra.pop();return}analysis();window.scrollTo(0,0)}
    if(d.site)choose(sites.find(r=>r.site===d.site));
    if(d.open){$('evidence').close();$('probe').close();tour(-1);go('atlas');reset();choose(allSites().find(r=>r.site===d.open))}
    if(d.weight){weight=d.weight;analysis()}
    if(d.mode){mode=d.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('active',x===b));legend();list();draw()}
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')&&activePage==='atlas'){setPicking(false);choose(null)}});
}
init().catch(e=>{$('loading').hidden=false;$('loading').textContent='Unable to load the research data. '+e.message;console.error(e)});
