"""Join dated complex-level observations to points without assigning damage to a point."""
import csv
import json
import math
import re
import unicodedata
from hashlib import sha256
from io import BytesIO
from zipfile import ZipFile

import shapefile
from pypdf import PdfReader

from pilot import ROOT, FLOOD, HOUSING, GEOD, TO_LL, xyz
from wajima import downloads, decode

PREF = 'https://www.pref.ishikawa.lg.jp/'
GSI = 'https://disaportal.gsi.go.jp/hazardmapportal/hazardmap/copyright/csv/naisui.csv'
SHAPE = PREF+'kasen/sinsui-m/documents/1700210003_maxall.zip'
RADIUS = 500
ZOOM = 15
WORLD = 256 * 2**ZOOM


def report(data, page):
    text = PdfReader(BytesIO(data)).pages[page-1].extract_text()
    return re.sub(r'\s+', '', unicodedata.normalize('NFKC', text))


def damage(text):
    rows = re.findall(r'([23]-\d)(輪島市|珠洲市)([^()]+?団地)\(.*?\)(\d+)床上浸水',text)
    if len(rows)!=6 or len({r[2] for r in rows})!=6:
        raise ValueError('Review changed damage table')
    return [dict(row=n, city=city, complex=name, october_units=int(units))
            for n,city,name,units in rows]


def lonlat(px,py):
    return px/WORLD*360-180, math.degrees(math.atan(math.sinh(math.pi*(1-2*py/WORLD))))


def proximity(lon,lat,load):
    """Nearest opaque classified z15 pixel center within 500 m, not nearest polygon."""
    west, south, _ = GEOD.fwd(lon,lat,225,RADIUS*1.45)
    east, north, _ = GEOD.fwd(lon,lat,45,RADIUS*1.45)
    x0,y0,_,_ = xyz(west,north,ZOOM)
    x1,y1,_,_ = xyz(east,south,ZOOM)
    best, hit, absent = RADIUS, None, 0
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            tile = load(f'{FLOOD}/{ZOOM}/{x}/{y}.png')
            if tile is None:
                absent += 1
                continue
            box = tile.getbbox()
            if not box:
                continue
            for j in range(box[1],box[3]):
                for i in range(box[0],box[2]):
                    band,flag,_ = decode(tile,i,j)
                    if flag is None:
                        continue
                    lng,lt = lonlat(x*256+i+0.5,y*256+j+0.5)
                    bearing,_,distance = GEOD.inv(lon,lat,lng,lt)
                    if distance <= best:
                        best = distance
                        hit = dict(distance_m=round(distance,1), bearing_deg=round(bearing%360,1),
                                   band_m=band, tile=f'{ZOOM}/{x}/{y}',pixel=[i,j])
    return dict(nearest_observed_pixel=hit,missing_tiles_in_search_box=absent)


def vector_check(data,lon,lat):
    """Nearest point on a rectangular JGD2011 grid cell, not its centroid."""
    with ZipFile(BytesIO(data)) as archive:
        def part(ext):
            return archive.read(next(n for n in archive.namelist() if n.endswith('.'+ext)))
        if b'JGD_2011' not in part('prj'):
            raise ValueError('Unexpected flood grid CRS')
        reader=shapefile.Reader(**{k:BytesIO(part(k)) for k in ['shp','shx','dbf']},encoding='cp932')
        nearest = None
        for cell in reader.iterShapeRecords(bbox=(lon-.01,lat-.01,lon+.01,lat+.01)):
            x0,y0,x1,y1=cell.shape.bbox
            if set(cell.shape.points)!={(x0,y0),(x0,y1),(x1,y0),(x1,y1)}:
                raise ValueError('Expected a rectangular mesh')
            x,y=max(x0,min(lon,x1)),max(y0,min(lat,y1))
            bearing,_,d=GEOD.inv(lon,lat,x,y)
            if nearest is None or d < nearest[0]:
                nearest=(d,bearing,cell.record)
        if not nearest or nearest[0]>500:
            raise ValueError('No nearby cell in W-44 validation area')
        d,bearing,record=nearest
        return dict(mesh=record['meshcode'],distance_m=round(d,2),bearing_deg=round(bearing%360,1),
                    depth_m=record['5m_sinsui'])


def main():
    raw=(ROOT/'wajima.geojson').read_bytes()
    data=json.loads(raw)
    get,load,log=downloads()
    reports=[]
    for num,page in [(21,10),(23,9)]:
        url=PREF+f'saigai/documents/higaihou_{num}.pdf'
        reports.append(damage(report(get(url),page)))
    if reports[0]!=reports[1]:
        raise ValueError('October reports differ; review before publishing')
    later=report(get(PREF+'kanri/documents/sumai01_1226.pdf'),3)
    if '6団地218戸で床上浸水' not in later:
        raise ValueError('Check December revision')
    housing=get(HOUSING)
    if sha256(housing).hexdigest()!=data['sources'][0]['sha256']:
        raise ValueError('Housing source mismatch')
    points={}
    for f in data['features']:
        r=f['properties']
        points[f['id']]=(r['complex'],'輪島市',r['units'],*TO_LL.transform(r['x3857'],r['y3857']),r['l2'])
    for f in json.loads(housing)['features']:
        p=f['properties']
        if p['県管理仮設住宅団地ID']=='SZ-32' and p['災害名']=='令和6年能登半島地震':
            points['SZ-32']=(p['団地名'],p['自治体名'],p['戸数'],*TO_LL.transform(*f['geometry']['coordinates']),None)
    for row in reports[0]:
        matches={}
        total=0
        for key,(name,city,units,lon,lat,old) in points.items():
            if (name,city)!=(row['complex'],row['city']):
                continue
            x,y,i,j=xyz(lon,lat,ZOOM)
            band=decode(load(f'{FLOOD}/{ZOOM}/{x}/{y}.png'),i,j)[0]
            if old and old!=band:
                raise ValueError('Changed center: '+key)
            matches[key]=band
            total+=units
        if not matches or total<row['october_units']:
            raise ValueError('Review unmatched complex: '+row['complex'])
        row.update(centers=matches,original_units=total)
        print(row)
    proximity_rows={}
    for key,(_,_,_,lon,lat,band) in points.items():
        if band in ('transparent','missing_404'):
            proximity_rows[key]=proximity(lon,lat,load)
    grid=vector_check(get(SHAPE),*points['W-44'][3:5])
    municipalities=list(csv.reader(get(GSI).decode('utf-8-sig').splitlines()))
    if not any('石川県' in r for r in municipalities):
        raise ValueError('Unexpected inland-flood list')
    listed=any('輪島市' in r for r in municipalities)
    print('W-44',grid,proximity_rows['W-44'],'inland listed',listed)
    print('proximity hits',sum(r['nearest_observed_pixel'] is not None for r in proximity_rows.values()))
    out=dict(input_sha256=sha256(raw).hexdigest(),event='2024-09-21',october_reports=reports[0],
             december_total=218,revision_allocation=None,river_zoom=ZOOM,radius_m=RADIUS,
             proximity=proximity_rows,w44_vector=grid,wajima_inland_listed=listed,sources=log)
    dest=ROOT/'history.json'
    tmp=dest.with_suffix('.tmp')
    tmp.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
    tmp.replace(dest)


if __name__=='__main__':
    main()
