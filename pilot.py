"""Sample fixed Wajima housing points against MLIT/GSI L2 flood raster."""
import csv
from datetime import datetime, timezone
from hashlib import sha256
from io import BytesIO
from math import floor, pi
from pathlib import Path

import requests
from PIL import Image
from pyproj import Geod, Transformer

ROOT = Path(__file__).resolve().parent
CACHE = ROOT / '.cache'
REV = '791165862f4748e926387937b6ddc317a5ca0bc5'
HOUSING = f'https://raw.githubusercontent.com/a-masumura/R06-Noto-Peninsula-EQ-temporary-housing/{REV}/令和6年能登半島地震_建設型応急仮設住宅.geojson'
FLOOD = 'https://disaportaldata.gsi.go.jp/raster/01_flood_l2_shinsuishin_data'
PALETTE = {(255,255,179): '<0.3', (248,225,166): '0.5-1',
           (247,245,169): '<0.5', (255,216,192): '0.5-3', (255,183,183): '3-5',
           (255,145,145): '5-10', (242,133,201): '10-20', (220,122,220): '20+'}
GROUPS = {'conventional': ['W-01','W-02','W-05'], 'town': ['W-04','W-08-1','W-12'],
          'control': ['W-41-1','W-41-2','W-41-3']}
TO_LL = Transformer.from_crs(3857,4326,always_xy=True)
TO_XY = Transformer.from_crs(4326,3857,always_xy=True)
GEOD = Geod(ellps='WGS84')


def xyz(lon, lat, zoom):
    x, y = TO_XY.transform(lon, lat)
    edge = 6378137 * pi
    half = 128 * 2**zoom
    tx, px = divmod(floor((1+x/edge)*half),256)
    ty, py = divmod(floor((1-y/edge)*half),256)
    return tx, ty, px, py


def classify(rgba):
    if not rgba or rgba[3] != 255 or rgba[:3] not in PALETTE:
        return 'unknown', None
    band = PALETTE[rgba[:3]]
    return band, int(band in ('3-5','5-10','10-20','20+'))


def write(name, rows):
    with (ROOT/name).open('w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def summary(rows):
    known = [r for r in rows if r['flag'] is not None]
    count = len(known)
    units = sum(r['units'] for r in known)
    return (sum(r['flag'] for r in known)/count if count else None,
            sum(r['units']*r['flag'] for r in known)/units if units else None)


def main():
    import json
    CACHE.mkdir(exist_ok=True)
    manifest, samples, tiles = [], [], {}
    session = requests.Session()
    session.headers['User-Agent'] = 'SecondGround/0.1 (Wajima student research pilot)'

    def download(url, name):
        path = CACHE/name
        if not path.exists():
            res = session.get(url, timeout=12)
            res.raise_for_status()
            path.write_bytes(res.content)
        data = path.read_bytes()
        manifest.append(dict(url=url, local=name, sha256=sha256(data).hexdigest(),
                             cached_utc=datetime.fromtimestamp(path.stat().st_mtime, timezone.utc).isoformat()))
        return data

    source = json.loads(download(HOUSING,'sites.geojson'))
    assert source['crs']['properties']['name']=='EPSG:3857'
    selected = [f for f in source['features'] if f['properties']['災害名']=='令和6年能登半島地震']
    assert len(selected)==184 and sum(f['properties']['戸数'] for f in selected)==6882
    wajima = {f['properties']['県管理仮設住宅団地ID']: f for f in selected if f['properties']['自治体名']=='輪島市'}
    assert len(wajima)==52 and sum(f['properties']['戸数'] for f in wajima.values())==2897
    for group, ids in GROUPS.items():
        for key in ids:
            f = wajima[key]
            prop = f['properties']
            assert prop['建築タイプ'].startswith('従来型' if group=='conventional' else 'まちづくり型')
            lon, lat = TO_LL.transform(*f['geometry']['coordinates'])
            assert 136 < lon < 138 and 37 < lat < 38
            for radius in (0,50,100):
                for bearing in range(0,360 if radius else 1,45):
                    lng, lt, _ = GEOD.fwd(lon, lat, bearing, radius)
                    x,y,i,j = xyz(lng,lt,15)
                    url = f'{FLOOD}/15/{x}/{y}.png'
                    if url not in tiles:
                        try:
                            tile = Image.open(BytesIO(download(url,f'{x}-{y}.png'))).convert('RGBA')
                            if tile.size != (256,256):
                                raise ValueError('bad tile size')
                            tiles[url] = tile
                        except (requests.RequestException, OSError, ValueError) as e:
                            print(url, e)
                            manifest.append(dict(url=url, local='unavailable', sha256='',
                                cached_utc=datetime.now(timezone.utc).isoformat()))
                            tiles[url] = None
                    rgba = tiles[url].getpixel((i,j)) if tiles[url] else None
                    band, flag = classify(rgba)
                    samples.append(dict(site=key, group=group, name=prop['団地名'], units=prop['戸数'],
                        radius_m=radius, bearing=bearing, lon=round(lng,7), lat=round(lt,7), tile=url,
                        pixel_x=i, pixel_y=j, rgba=rgba or 'unavailable', band_m=band, flag=flag))
    write('manifest.csv',manifest)
    write('samples.csv',samples)
    centers = [r for r in samples if not r['radius_m']]
    write('centers.csv',centers)
    for r in centers:
        print(r['site'],r['name'],r['units'],r['lat'],r['lon'],r['rgba'],r['band_m'])
    for group in ('conventional','town'):
        print(group,summary([r for r in centers if r['group']==group]))


if __name__ == '__main__':
    main()
