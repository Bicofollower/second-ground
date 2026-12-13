export function readCoordinates(text){
  const lines=text.trim().split(/\r?\n/);
  if (/^(lat|latitude),(lon|longitude)(,units)?$/i.test(lines[0].replaceAll(' ',''))) lines.shift();
  if(!lines.length||lines.length>20)throw Error('Provide 1–20 rows.');
  const seen=new Set();
  return lines.map((line,i)=>{
    const cols=line.split(',').map(c=>c.trim());
    const [lat,lon,units]=cols.map(Number);
    if(cols.length<2||cols.length>3||cols.some(c=>!/^\d+(\.\d+)?$/.test(c))||lat<20||lat>46||lon<122||lon>154||
      (units!==undefined&&(!Number.isSafeInteger(units)||units<=0||units>1000000)))throw Error(`Check row ${i+1}: lat,lon and optional positive units in Japan.`);
    const id=`${lat},${lon}`;
    if(seen.has(id))throw Error(`Repeated coordinates at row ${i+1}.`);
    seen.add(id);return {lat,lon,units};
  });
}

export function thresholdRows(rows,threshold){
  // Only published boundaries can classify a band without guessing its depth.
  if(![0.5,3,5].includes(threshold))throw Error('Unsupported threshold');
  return rows.map(r=>({...r,threshold,flag:flag(r.l2,threshold)}));
}

// Shared browser / Node engine. Shares are fractions, differences are percentage points.
const high = new Set(['3-5', '5-10', '10-20', '20+']);
const low = new Set(['<0.3', '<0.5', '0.5-1', '0.5-3']);
const unknown = new Set(['transparent', 'missing_404', 'unrecognized']);
const types = ['conventional', 'town'];

function flag(band,threshold=3) {
  if (high.has(band)||low.has(band)) return Number(!band.startsWith('<')&&parseFloat(band)>=threshold);
  if (unknown.has(band)) return null;
  throw new Error(`Unexpected flood band: ${band}`);
}

export async function loadSites(inventoryBytes, sensitivity, history) {
  const hash = await globalThis.crypto.subtle.digest('SHA-256', inventoryBytes);
  const hex = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
  if (hex !== sensitivity.input_sha256 || hex !== history.input_sha256) {
    throw new Error('Snapshot mismatch: regenerate both derived datasets from this inventory');
  }
  const inventory = JSON.parse(new TextDecoder().decode(inventoryBytes));
  const observed = new Map();
  for (const report of history.october_reports) {
    if (report.city !== '輪島市') continue;
    if (observed.has(report.complex)) throw new Error('Duplicate historical complex');
    observed.set(report.complex, report);
  }
  const sites = inventory.features.map(({id, properties:p, geometry}) => {
    const spatial = sensitivity.sites[id];
    if (p.site !== id || !spatial || flag(p.l2) !== p.flag) throw new Error(`Invalid center ${id}`);
    for (const radius of [50,100]) {
      const bands = spatial.rings[radius].bands;
      if (bands.length !== 8) throw new Error(`Incomplete ring ${id}`);
      bands.forEach(b=>flag(b));
    }
    const proximity = history.proximity[id] ?? null;
    if ((p.flag === null) !== Boolean(proximity)) throw new Error(`Invalid proximity join ${id}`);
    return {...p, coordinates:geometry.coordinates, spatial, proximity,
      report:observed.get(p.complex) ?? null};
  });
  if (sites.length !== 52 || new Set(sites.map(s=>s.site)).size !== 52 ||
      sensitivity.bearings.join(',') !== '0,45,90,135,180,225,270,315') throw new Error('Unexpected sample frame');
  for (const [name, report] of observed) {
    const members = sites.filter(s=>s.complex === name);
    if (members.length !== Object.keys(report.centers).length ||
        members.some(s=>report.centers[s.site] !== s.l2) ||
        members.reduce((n,s)=>n+s.units,0) !== report.original_units) throw new Error(`Unmatched complex ${name}`);
  }
  return sites;
}

function measure(rows, weighted) {
  let total=0, classified=0, flagged=0;
  for (const row of rows) {
    const weight = weighted ? row.units : 1;
    total += weight;
    if (row.flag === null) continue;
    classified += weight;
    flagged += row.flag * weight;
  }
  const missing = total-classified;
  return {total, classified, flagged, missing, share:classified ? flagged/classified : null,
    bounds:total ? [flagged/total, (flagged+missing)/total] : null};
}

function group(rows) {
  const site = measure(rows,false), capacity = measure(rows,true);
  // Each missing point has ONE possible true flag shared by both weighting methods.
  // Its contribution to capacity minus site share is U_i/sum(U) - 1/n if flagged.
  let min=0, max=0;
  for (const row of rows) {
    const delta = row.units/capacity.total - 1/site.total;
    min += row.flag === null ? Math.min(delta,0) : delta*row.flag;
    max += row.flag === null ? Math.max(delta,0) : delta*row.flag;
  }
  return {site,capacity,weightingBounds:rows.length ? [min,max] : null};
}

function delta(a,b) {
  return a == null || b == null ? null : a-b;
}

function range(a,b) {
  return a && b ? [100*(a[0]-b[1]),100*(a[1]-b[0])] : null;
}

export function compare(rows) {
  const seen = new Set();
  for (const r of rows) {
    if (!r.site || seen.has(r.site) || !types.includes(r.group) || ![0,1,null].includes(r.flag) ||
        !Number.isSafeInteger(r.units) || r.units <= 0) throw new Error(`Invalid or repeated site ${r.site}`);
    seen.add(r.site);
  }
  const [c,t] = types.map(type=>group(rows.filter(r=>r.group===type)));
  const gap = key => {
    const diff = delta(t[key].share,c[key].share);
    return diff === null ? null : 100*diff;
  };
  const site=gap('site'), capacity=gap('capacity');
  return {conventional:c, town:t, gapPP:{site,capacity,weighting:delta(capacity,site)},
    boundsPP:{site:range(t.site.bounds,c.site.bounds), capacity:range(t.capacity.bounds,c.capacity.bounds),
      weighting:range(t.weightingBounds,c.weightingBounds)}};
}

// Compare each common displacement with its OWN matched set of original centers.
function shift(rows,radius,index) {
  const before=[], after=[];
  let up=0, down=0;
  for (const r of rows) {
    const next = flag(r.spatial.rings[radius].bands[index],r.threshold);
    if (r.flag === null || next === null) continue;
    before.push(r);
    after.push({...r,flag:next});
    if (next>r.flag) up++;
    if (next<r.flag) down++;
  }
  const base=compare(before), moved=compare(after);
  return {radius,bearing:index*45,paired:before.length,excluded:rows.length-before.length,
    up,down,base,moved};
}

export function analyze(rows) {
  const baseline=compare(rows);
  const complexes=new Map();
  for (const row of rows) {
    if (!complexes.has(row.complex)) complexes.set(row.complex,[]);
    complexes.get(row.complex).push(row);
  }
  function omit(excluded) {
    const result=compare(rows.filter(r=>!excluded.has(r.complex)));
    return {result, changePP: Object.fromEntries(Object.keys(baseline.gapPP).map(k=>
      [k,delta(result.gapPP[k],baseline.gapPP[k])]))};
  }
  const review=[];
  for (const [name, members] of complexes) {
    const report=members[0].report;
    const missing=members.filter(r=>r.flag===null);
    const mixed=members.filter(r=>r.spatial.status==='mixed');
    const reasons=[];
    const historyGap=Boolean(report && Object.values(report.centers).every(b=>flag(b)===null));
    if (historyGap) reasons.push('Documented complex flooding; no readable river band at any recorded center');
    if (missing.length) reasons.push('Check model coverage and location');
    if (mixed.length) reasons.push('Samples cross the 3 m threshold');
    if (members.some(r=>r.spatial.unknown>0)) reasons.push('Incomplete nearby coverage');
    if (members.some(r=>Object.values(r.spatial.zones).includes('unrecognized'))) reasons.push('Review ambiguous sediment color');
    const influence=omit(new Set([name]));
    // A resolved unknown removes its full weight from the gap's range, whichever side it falls on.
    const gainPP=missing.reduce((n,r)=>n+100*r.units/baseline[r.group].capacity.total,0);
    const missingUnits=missing.reduce((n,r)=>n+r.units,0);
    review.push({name,gainPP,missingUnits,ids:members.map(r=>r.site),units:members.reduce((n,r)=>n+r.units,0),
      report,historyGap,missing:missing.length,mixed:mixed.length,reasons,influence});
  }
  // Review order, not a danger index. Sort by gaps, mixed samples, then influence.
  review.sort((a,b)=>Number(b.historyGap)-Number(a.historyGap) || Number(!!b.missing)-Number(!!a.missing) ||
    Number(!!b.mixed)-Number(!!a.mixed) || Math.abs(b.influence.changePP.capacity??0)-Math.abs(a.influence.changePP.capacity??0) ||
    b.units-a.units || a.ids[0].localeCompare(b.ids[0]));
  const reports=review.filter(c=>c.report);
  const area=new Set([...complexes.keys()].filter(n=>n.startsWith('山岸町')));
  return {baseline,review,withoutYamagishi:omit(area),
    history:{complexes:reports.length,noBand:reports.filter(c=>c.historyGap).length},
    shifts:[50,100].flatMap(radius=>Array.from({length:8},(_,i)=>shift(rows,radius,i)))};
}
