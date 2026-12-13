"""Reconcile the Wajima inventory and audit center-point L2 flood data availability."""
import csv
import json
import re
import unicodedata
from collections import Counter
from datetime import datetime, timezone
from functools import lru_cache
from hashlib import sha256
from io import BytesIO

import requests
from PIL import Image
from pypdf import PdfReader
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

from pilot import ROOT, TO_LL, FLOOD, HOUSING, classify, xyz

INVENTORY = 'https://www.pref.ishikawa.lg.jp/kenju/saigai/documents/241223_okyukasetsu_jishin_1.pdf'
PREF = FLOOD.replace('_data', '_pref_data/17')
TYPES = {'従来型': 'conventional', 'まちづくり型': 'town', 'ふるさと回帰型': 'return'}


def normalize(name):
    name = unicodedata.normalize('NFKC', name).strip()
    return {'輪島港第1・第2・第3団地': '輪島港第1・2・3団地',
            '二俣第1団地': '二俣町第1団地'}.get(name, name)


def inventory(data):
    rows = {}
    for page in PdfReader(BytesIO(data)).pages[:2]:
        text = unicodedata.normalize('NFKC', page.extract_text())
        # The W-48 construction site wraps across three lines.
        text = text.replace('浦上第1団地\n門前浦上グラウンドゴルフ場\n横\n','浦上第1団地 門前浦上グラウンドゴルフ場横 ')
        for name, units, notes in re.findall(
                r'^(\S+団地) .*?輪島市.*? (\d+) R6\.\S+ R6\.\S+(.*)$', text, re.M):
            key = (normalize(name), int(units))
            if key in rows:
                raise ValueError(f'Ambiguous inventory row: {key}')
            rows[key] = (page.page_number + 1, 'town' if 'まちづくり型' in notes else 'conventional')
    if len(rows) != 52:
        raise ValueError(f'Expected 52 PDF rows; got {len(rows)}')
    return rows


def sites(source, official):
    if source['crs']['properties']['name'] != 'EPSG:3857':
        raise ValueError('Wrong input CRS')
    counts, capacity = Counter(), Counter()
    result, matched = {}, set()
    for f in source['features']:
        p = f['properties']
        if p['災害名'] != '令和6年能登半島地震':
            continue
        kind = TYPES[p['建築タイプ'].split('（')[0]]
        units = p['戸数']
        counts[kind] += 1
        capacity[kind] += units
        if p['自治体名'] != '輪島市':
            continue
        key = p['県管理仮設住宅団地ID']
        pair = normalize(p['団地名']), units
        if not key or key in result or pair in matched or pair not in official:
            raise ValueError(f'Unmatched or duplicate {key}: {pair}')
        page, pdf_type = official[pair]
        if pdf_type != kind or units <= 0 or f['geometry']['type'] != 'Point':
            raise ValueError(f'Invalid site: {key}')
        matched.add(pair)
        x,y = f['geometry']['coordinates']
        lon,lat = TO_LL.transform(x,y)
        if not (136.5 < lon < 137.3 and 37.1 < lat < 37.6):
            raise ValueError(f'Unexpected Wajima location: {key}')
        result[key] = dict(site=key, source_id=p['GlobalID'], name=p['団地名'], complex=pair[0],
                           group=kind, original_type=p['建築タイプ'], units=units, pdf_page=page,
                           x3857=x, y3857=y, lon=lon, lat=lat, location='community_point',
                           conversion='not_verified')
    if counts != {'conventional':145,'town':35,'return':4} or capacity != {'conventional':5279,'town':1570,'return':33}:
        raise ValueError('Earthquake inventory changed')
    if matched != set(official) or len({p['source_id'] for p in result.values()}) != 52 or len(result)!=52:
        raise ValueError('Incomplete crosswalk')
    return list(sorted(result.values(),key=lambda r:r['site']))


def decode(tile,i,j):
    if tile is None:
        return 'missing_404', None, None
    rgba = tile.getpixel((i,j))
    band, flag = classify(rgba)
    if flag is None:
        band = 'transparent' if rgba[3] == 0 else 'unrecognized'
    return band, flag, rgba


def downloads():
    session = requests.Session()
    session.headers['User-Agent'] = 'SecondGround/0.2 (Wajima student research)'
    session.mount('https://',HTTPAdapter(max_retries=Retry(total=2,backoff_factor=1,status_forcelist=[429,500,502,503,504])))
    log = []

    def get(url, tile=False):
        res = session.get(url,timeout=15)
        missing = tile and res.status_code == 404
        if not missing:
            res.raise_for_status()
        log.append(dict(url=url,status=res.status_code,sha256='' if missing else sha256(res.content).hexdigest(),
                        retrieved=datetime.now(timezone.utc).isoformat(timespec='seconds')))
        return None if missing else res.content

    @lru_cache(None)
    def load(url):
        data = get(url,True)
        if data is None:
            return None
        img = Image.open(BytesIO(data)).convert('RGBA')
        if img.size != (256,256):
            raise ValueError('Unexpected dimensions')
        return img

    return get, load, log


def main():
    get, load, log = downloads()
    rows = sites(json.loads(get(HOUSING)), inventory(get(INVENTORY)))
    with (ROOT/'centers.csv').open() as file:
        pilot = {r['site']:r for r in csv.DictReader(file)}
    for row in rows:
        for layer,z,label in [(FLOOD,15,'l2'),(PREF,15,'ishikawa'),(FLOOD,17,'detail')]:
            x,y,i,j = xyz(row['lon'],row['lat'],z)
            url = f'{layer}/{z}/{x}/{y}.png'
            band,flag,rgba = decode(load(url),i,j)
            row[label] = band
            if label == 'l2':
                row.update(tile=f'{z}/{x}/{y}', pixel=[i,j], rgba=rgba, flag=flag)
        row['review'] = row['l2'] if row['flag'] is None else 'classified'
        if row['l2'] != row['detail'] or row['l2'] != row['ishikawa']:
            row['review'] += '; cross-check differs'
        if row['site'] in pilot:
            prev = pilot[row['site']]
            if (row['l2'] if row['flag'] is not None else 'unknown') != prev['band_m']:
                raise ValueError('Pilot classification changed: '+row['site'])
    for group in ('conventional','town'):
        selected = [r for r in rows if r['group']==group]
        print(group,len(selected),sum(r['units'] for r in selected))
        for band in sorted({r['l2'] for r in selected}):
            part=[r for r in selected if r['l2']==band]
            print(band,len(part),sum(r['units'] for r in part))
    print('cross-check differences:',[(r['site'],r['l2'],r['ishikawa'],r['detail']) for r in rows if ';' in r['review']])
    print('complex names:',len({r['complex'] for r in rows}))
    data = dict(type='FeatureCollection',features=[],sources=log)
    for row in rows:
        point=[round(row.pop(k),7) for k in ('lon','lat')]
        data['features'].append(dict(type='Feature',id=row['site'],geometry=dict(type='Point',coordinates=point),properties=row))
    (ROOT/'wajima.geojson').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')


if __name__ == '__main__':
    main()
