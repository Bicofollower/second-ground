import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadSites,compare,analyze,readCoordinates,thresholdRows} from './analysis.mjs';

const read = f=>readFileSync(new URL(f,import.meta.url));
const geo=read('wajima.geojson'), spatial=JSON.parse(read('sensitivity.json')), history=JSON.parse(read('history.json'));
const sites=await loadSites(geo,spatial,history);
const result=analyze(sites);
test('potential visit gains add to the uncertainty width and count complexes once',()=>{
  const sorted=result.review.slice().sort((a,b)=>b.gainPP-a.gainPP);
  const [lo,hi]=result.baseline.boundsPP.capacity;
  assert.ok(Math.abs(sorted.reduce((n,c)=>n+c.gainPP,0)-(hi-lo))<1e-9);
  assert.equal(sorted.slice(0,5).reduce((n,c)=>n+c.missingUnits,0),426);
  assert.ok(Math.abs(sorted.slice(0,5).reduce((n,c)=>n+c.gainPP,0)-32.80634349296544)<1e-9);
  assert.equal(sorted.find(c=>c.ids.includes('W-18')).missingUnits,79);
});
test('custom rows reject invalid locations, duplicates and bad capacities',()=>{
  assert.deepEqual(readCoordinates('lat,lon,units\n37,136,4'),[{lat:37,lon:136,units:4}]);
  for(const s of ['136,37','37,136,0','37,136\n37.0,136','37,=123','lat,lon'])assert.throws(()=>readCoordinates(s));
});
test('threshold scenarios respect bands, missingness and the original snapshot',()=>{
  const a=analyze(thresholdRows(sites,0.5));
  assert.equal(a.baseline.town.site.flagged,10);
  assert.equal(a.baseline.conventional.site.flagged,16);
  assert.equal(a.baseline.conventional.site.missing,15);
  const b=analyze(thresholdRows(sites,5));
  assert.equal(b.baseline.town.site.flagged,0);
  assert.deepEqual(analyze(thresholdRows(sites,3)).baseline,result.baseline);
  assert.throws(()=>thresholdRows(sites,2));
});
const close=(a,b)=>assert.ok(Number.isFinite(a) && Math.abs(a-b)<1e-9,`${a} vs ${b}`);

test('rejects stale files and incorrect history joins',async()=>{
  await assert.rejects(loadSites(geo,spatial,{...history,input_sha256:'changed'}),/mismatch/);
  const bad=structuredClone(history);
  bad.october_reports[0].original_units++;
  await assert.rejects(loadSites(geo,spatial,bad),/Unmatched/);
});
test('two denominators and the classified-only difference',()=>{
  const {conventional:c,town:t,gapPP}=result.baseline;
  assert.deepEqual([c.site.classified,t.site.classified,c.capacity.missing,t.capacity.missing],[20,10,656,377]);
  close(gapPP.site,30);
  close(gapPP.capacity,100*(221/725-158/1139));
  close(gapPP.weighting,gapPP.capacity-30);
});
test('null is not zero and invalid records are rejected',()=>{
  assert.equal(analyze([]).baseline.gapPP.capacity,null);
  const x=analyze(sites.filter(s=>s.flag===null));
  assert.equal(x.baseline.town.site.share,null);
  assert.deepEqual(x.baseline.boundsPP.capacity,[-100,100]);
  assert.throws(()=>compare([sites[0],sites[0]]));
  assert.throws(()=>compare([{...sites[0],units:0}]));
});
test('all three bound pairs equal brute-force extrema for a small cohort',()=>{
  const sample=sites.filter(s=>['W-01','W-02','W-04','W-29','W-44','W-47'].includes(s.site));
  const variants=Array.from({length:16},(_,bits)=>{
    let i=0;
    return compare(sample.map(s=>({...s,flag:s.flag??((bits>>i++)&1)}))).gapPP;
  });
  for (const [key,pair] of Object.entries(compare(sample).boundsPP)) {
    const values=variants.map(v=>v[key]);
    close(pair[0],Math.min(...values));
    close(pair[1],Math.max(...values));
  }
});
test('full-sample bounds reproduce the phase 3 extrema',()=>{
  for (const type of ['town','conventional']) for(const method of ['site','capacity']) {
    assert.deepEqual(result.baseline[type][method].bounds,spatial.bounds[type][method]);
  }
});
test('one complex per omission; W-41-4 remains when No. 2 omitted',()=>{
  assert.equal(result.review.length,44);
  const item=result.review.find(c=>c.ids.includes('W-41-1'));
  assert.equal(item.units,175);
  const gap=item.influence.result.gapPP;
  close(gap.site,100*(1/7-2/20));
  close(gap.capacity,100*(46/550-158/1139));
  close(result.withoutYamagishi.result.gapPP.capacity,-100*158/1139);
});
test('complex-level events and reasons survive filtering',()=>{
  assert.deepEqual(result.history,{complexes:5,noBand:2});
  assert.deepEqual(result.review.filter(c=>c.historyGap).map(c=>c.name).sort(),['浦上第1団地','稲屋町第1団地'].sort());
  const subset=analyze(sites.filter(s=>s.site==='W-48'));
  assert.equal(subset.review[0].report.october_units,32);
  assert.equal(subset.history.complexes,1);
  assert.equal(subset.review[0].units,45);
});
test('directional comparisons never change sample membership between arms',()=>{
  assert.equal(result.shifts.length,16);
  for(const s of result.shifts){
    assert.equal(s.paired+s.excluded,52);
    for(const group of ['town','conventional']) for(const k of ['site','capacity']){
      assert.equal(s.base[group][k].classified,s.moved[group][k].classified);
    }
  }
  const south=result.shifts.find(s=>s.radius===100 && s.bearing===180);
  assert.equal(south.paired,26);
  assert.ok(south.base.gapPP.capacity>0 && south.moved.gapPP.capacity<0);
});
