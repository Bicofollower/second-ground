import unittest
import json
from PIL import Image
from wajima import ROOT, decode, normalize
from pilot import classify, summary, xyz
from sensitivity import bounds, stability, warning, ZONES
from history import damage, proximity, lonlat, WORLD
from hashlib import sha256
import csv


class PilotTests(unittest.TestCase):
    def test_missing_is_not_safe(self):
        for pixel in (None, (0,0,0,0), (255,183,183,0), (1,2,3,255)):
            self.assertEqual(classify(pixel), ('unknown', None))

    def test_threshold(self):
        self.assertEqual(classify((255,216,192,255)), ('0.5-3',0))
        self.assertEqual(classify((255,183,183,255)), ('3-5',1))

    def test_weighting(self):
        rows = [dict(units=n, flag=f) for n,f in [(10,1),(200,0),(15,1),(175,0),(900,None)]]
        self.assertEqual(summary(rows), (0.5,0.0625))

    def test_missing_denominator(self):
        self.assertEqual(summary([dict(units=30,flag=None)]), (None,None))

    def test_tile_origin(self):
        self.assertEqual(xyz(0,0,1), (1,1,0,0))


class WajimaTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.snapshot = json.loads((ROOT/'wajima.geojson').read_text(encoding='utf8'))
        cls.rows = [f['properties'] for f in cls.snapshot['features']]

    def test_unknown_reasons(self):
        self.assertEqual(decode(None,0,0)[:2], ('missing_404',None))
        self.assertEqual(decode(Image.new('RGBA',(1,1)),0,0)[:2], ('transparent',None))
        self.assertEqual(decode(Image.new('RGBA',(1,1),'white'),0,0)[:2], ('unrecognized',None))

    def test_crosswalk(self):
        self.assertEqual(normalize('三井町第２団地'),'三井町第2団地')
        self.assertEqual(len(self.rows),52)
        self.assertEqual(len({p['site'] for p in self.rows}),52)
        self.assertEqual(len({p['complex'] for p in self.rows}),44)
        self.assertEqual(sum(p['units'] for p in self.rows if p['complex']=='山岸町第2団地'),175)

    def test_snapshot_groups(self):
        for group,expected in [('conventional',(35,1795,20,1139,2,158)),('town',(17,1102,10,725,4,221))]:
            rows=[p for p in self.rows if p['group']==group]
            known=[p for p in rows if p['flag'] is not None]
            high=[p for p in known if p['flag']==1]
            counts=tuple(x for subset in (rows,known,high) for x in (len(subset),sum(p['units'] for p in subset)))
            self.assertEqual(counts,expected)

    def test_coordinate_and_provenance(self):
        for f in self.snapshot['features']:
            p=f['properties']
            x,y,i,j=xyz(*f['geometry']['coordinates'],15)
            self.assertEqual((p['tile'],p['pixel']),(f'15/{x}/{y}',[i,j]))
            self.assertEqual(classify(tuple(p['rgba']) if p['rgba'] else None)[1],p['flag'])
            self.assertTrue(any(s['url'].endswith('/'+p['tile']+'.png') for s in self.snapshot['sources']))

    def test_sensitivity_states(self):
        self.assertEqual(stability([None]*17), 'no_data')
        self.assertEqual(stability([0,None]), 'incomplete')
        self.assertEqual(stability([1,0,None]), 'mixed')
        self.assertEqual(stability([1]*17), 'stable')

    def test_extreme_bounds(self):
        rows=[dict(flag=f, units=u) for f,u in [(0,1),(1,2),(None,7)]]
        self.assertEqual(bounds(rows), [1/3,2/3])
        self.assertEqual(bounds(rows,True), [0.2,0.9])
        self.assertIsNone(bounds([]))

    def test_zone_legend(self):
        for rgba,label in [((230,200,50,193),'unrecognized'),((230,200,50,255),'warning'),
                           ((235,211,91,255),'proposed'),((165,0,33,255),'special')]:
            self.assertEqual(warning(Image.new('RGBA',(1,1),rgba),0,0,ZONES['debris'][1]),label)

    def test_all_offsets(self):
        data=json.loads((ROOT/'sensitivity.json').read_text())
        self.assertEqual(data['input_sha256'],sha256((ROOT/'wajima.geojson').read_bytes()).hexdigest())
        self.assertEqual(set(data['sites']),{p['site'] for p in self.rows})
        for row in self.rows:
            site=data['sites'][row['site']]
            self.assertEqual(set(site['zones']),set(ZONES))
            flags=[row['flag']]
            for radius in ('50','100'):
                ring=site['rings'][radius]
                self.assertEqual(len(ring['bands']),8)
                self.assertEqual(ring['above']+ring['below']+ring['unknown'],8)
                flags.extend([0]*ring['below']+[1]*ring['above']+[None]*ring['unknown'])
            self.assertEqual(stability(flags),site['status'])
            self.assertEqual(flags.count(None),site['unknown'])

    def test_pilot_offsets_unchanged(self):
        data=json.loads((ROOT/'sensitivity.json').read_text())
        with (ROOT/'samples.csv').open(encoding='utf8') as f:
            for row in csv.DictReader(f):
                if row['radius_m']=='0':
                    continue
                ring=data['sites'][row['site']]['rings'][row['radius_m']]
                band=ring['bands'][data['bearings'].index(int(row['bearing']))]
                self.assertEqual('unknown' if band in ('transparent','missing_404','unrecognized') else band,row['band_m'])

    def test_history_does_not_multiply_damage(self):
        h=json.loads((ROOT/'history.json').read_text())
        self.assertEqual(h['input_sha256'],sha256((ROOT/'wajima.geojson').read_bytes()).hexdigest())
        records=h['october_reports']
        self.assertEqual(len(records),6)
        self.assertEqual(sum(r['october_units'] for r in records),222)
        self.assertEqual(h['december_total'],218)
        self.assertIsNone(h['revision_allocation'])
        self.assertEqual(sum(len(r['centers']) for r in records),9)
        for r in records:
            if r['city']=='輪島市':
                group=[p for p in self.rows if p['complex']==r['complex']]
                self.assertEqual(r['centers'],{p['site']:p['l2'] for p in group})
                self.assertEqual(sum(p['units'] for p in group),r['original_units'])
        self.assertEqual(set(h['proximity']),{p['site'] for p in self.rows if p['flag'] is None})
        self.assertAlmostEqual(h['w44_vector']['distance_m'],75,delta=1)

    def test_history_parser(self):
        text=''.join(f'2-{i}輪島市X{i}団地(農地(前))1床上浸水' for i in range(6))
        self.assertEqual(len(damage(text)),6)
        with self.assertRaises(ValueError):
            damage(text[:-5])

    def test_proximity_missing_and_boundary(self):
        lon,lat=lonlat(WORLD/2+0.5,WORLD/2+0.5)
        self.assertIsNone(proximity(lon,lat,lambda url:None)['nearest_observed_pixel'])
        tile=Image.new('RGBA',(256,256))
        tile.putpixel((255,0),(255,183,183,255))
        hit=proximity(lon,lat,lambda url:tile)['nearest_observed_pixel']
        self.assertAlmostEqual(hit['distance_m'],4.8,delta=0.1)
        self.assertEqual(hit['bearing_deg'],270)
