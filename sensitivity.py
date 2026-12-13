"""Phase 3: paired flood sensitivity and separate sediment warning point checks."""
import json
from collections import Counter
from hashlib import sha256

from pilot import ROOT, GEOD, FLOOD, TO_LL, xyz
from wajima import decode, downloads

# MLIT/GSI gsiPopups.js RasterLegend: proposed and designated are different.
ZONES = {
    'landslide': ('jisuberi', [(255,173,51),(255,153,0),(195,51,83),(180,0,40)]),
    'debris': ('dosekiryu', [(235,211,91),(230,200,50),(183,51,77),(165,0,33)]),
    'slope': ('kyukeisha', [(251,235,51),(250,230,0),(251,83,51),(250,40,0)])
}
LABELS = ['proposed','warning','proposed_special','special']
BEARINGS = list(range(0,360,45))


def warning(tile, i, j, palette):
    if tile is None:
        return 'missing_404'
    pixel = tile.getpixel((i,j))
    if not pixel[3]:
        return 'transparent'
    if pixel[3] != 255 or pixel[:3] not in palette:
        return 'unrecognized'
    return LABELS[palette.index(pixel[:3])]


def stability(flags):
    known = set(flags) - {None}
    if len(known) == 2:
        return 'mixed'
    if not known:
        return 'no_data'
    return 'incomplete' if None in flags else 'stable'


def bounds(rows, weighted=False):
    """Extreme shares if every missing center is below or above the threshold."""
    weights = Counter()
    for r in rows:
        weights[r['flag']] += r['units'] if weighted else 1
    total = sum(weights.values())
    if not total:
        return None
    return [weights[1]/total, (weights[1]+weights[None])/total]


def main():
    data = (ROOT/'wajima.geojson').read_bytes()
    features = json.loads(data)['features']
    _, load, log = downloads()
    output = dict(input_sha256=sha256(data).hexdigest(), zoom=15, bearings=BEARINGS,
                  sites={}, sources=log, bounds={})
    rows = [f['properties'] for f in features]
    for row in rows:
        lon,lat = TO_LL.transform(row['x3857'],row['y3857'])
        x,y,i,j = xyz(lon,lat,15)
        tile = load(f'{FLOOD}/15/{x}/{y}.png')
        if decode(tile,i,j)[:2] != (row['l2'],row['flag']):
            raise ValueError('Changed flood center: '+row['site'])
        record = dict(zones={}, detail={}, rings={})
        for key,(name,palette) in ZONES.items():
            base = f'https://disaportaldata.gsi.go.jp/raster/05_{name}keikaikuiki'
            label = warning(load(f'{base}/15/{x}/{y}.png'),i,j,palette)
            record['zones'][key] = label
            if label not in ('transparent','missing_404'):
                dx,dy,di,dj = xyz(lon,lat,17)
                detail = load(f'{base}/17/{dx}/{dy}.png')
                record['detail'][key] = warning(detail,di,dj,palette)
        all_flags = [row['flag']]
        for radius in (50,100):
            bands, flags = [], []
            for bearing in BEARINGS:
                lng,lt,_ = GEOD.fwd(lon,lat,bearing,radius)
                tx,ty,px,py = xyz(lng,lt,15)
                band,flag,_ = decode(load(f'{FLOOD}/15/{tx}/{ty}.png'),px,py)
                bands.append(band)
                flags.append(flag)
            record['rings'][radius] = dict(bands=bands, above=flags.count(1),
                below=flags.count(0), unknown=flags.count(None), status=stability([row['flag'],*flags]))
            all_flags.extend(flags)
        record.update(status=stability(all_flags),unknown=all_flags.count(None),above=all_flags.count(1))
        output['sites'][row['site']] = record
    for group in ('town','conventional'):
        selected = [r for r in rows if r['group']==group]
        output['bounds'][group] = dict(site=bounds(selected),capacity=bounds(selected,True))
    for key in ZONES:
        print(key,Counter(r['zones'][key] for r in output['sites'].values()))
    print('Flood:',Counter(r['status'] for r in output['sites'].values()))
    print('Bounds:',output['bounds'])
    dest = ROOT/'sensitivity.json'
    temp = dest.with_suffix('.tmp')
    temp.write_text(json.dumps(output,separators=(',',':'))+'\n',encoding='utf8')
    temp.replace(dest)


if __name__ == '__main__':
    main()
