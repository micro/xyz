import hashlib,json,unittest
from pathlib import Path
from catalog_packages import prior_fingerprints,source_fingerprint
ROOT=Path(__file__).resolve().parents[1]
class CatalogTests(unittest.TestCase):
 def test_pocket_inventory_matches_sources(self):
  import re
  lines=(ROOT/'shared/pocket/list.txt').read_text().splitlines()
  declared=set(); slots=set(); family=None
  for line in lines:
   if line.startswith('# '):
    family=line[2:];continue
   slot,name,_=line.split('|',2)
   self.assertIn(int(slot),range(10)); self.assertNotIn((family,slot),slots)
   slots.add((family,slot))
   slug=re.sub('[^a-z0-9]+','-',name.lower()).strip('-')
   self.assertNotIn(slug,declared);declared.add(slug)
  actual={p.parent.name for p in ROOT.glob('apps/*/build.py') if 'shared.pocket' in p.read_text()}
  self.assertEqual(declared,actual)
  # Every package must refer to an extant app, including older versions.
  for p in (ROOT/'packages').glob('*.json'):
   self.assertTrue((ROOT/'apps'/json.loads(p.read_text())['slug']/'app.json').is_file(),str(p))
 def test_source_fingerprint_encoding(self):
  self.assertEqual(source_fingerprint({'name':'A','description':'é','tags':'','html':'<p>✓</p>','icon':''}),'a0d3fc42790f49cd4394cb118d2acc79b1e5bab49605f9232a9ec505f01a7df0')
 def test_learning_companion_historical_url_is_safely_superseded(self):
  catalog={entry['slug']:entry for entry in json.loads((ROOT/'catalog.json').read_text())}
  old=catalog['assistant']
  self.assertEqual(old['superseded_by'],'learning-companion')
  self.assertNotIn('assistant',{slug for entries in json.loads((ROOT/'placements.json').read_text()).values() for slug in entries})
  self.assertIn('64b3d9d88e493042f954e46f16cd84eba6d2f701d76107c07b151e42e4428ff4',old['prior_fingerprints'])
  self.assertEqual((ROOT/'apps/assistant/index.html').read_text(),(ROOT/'apps/learning-companion/index.html').read_text())
 def test_native_agents_launcher_is_archived(self):
  catalog={entry['slug']:entry for entry in json.loads((ROOT/'catalog.json').read_text())}
  self.assertTrue(catalog['specialists']['retired'])
  self.assertTrue(json.loads((ROOT/'apps/specialists/app.json').read_text())['retired'])
  self.assertNotIn('apps/specialists/index.html',(ROOT/'index.html').read_text())
  self.assertTrue((ROOT/catalog['specialists']['package']).is_file())
  self.assertNotIn('specialists',{slug for entries in json.loads((ROOT/'placements.json').read_text()).values() for slug in entries})
 def test_duplicate_day_planner_is_archived(self):
  catalog={entry['slug']:entry for entry in json.loads((ROOT/'catalog.json').read_text())}
  self.assertTrue(catalog['day-planner']['retired'])
  self.assertTrue(json.loads((ROOT/'apps/day-planner/app.json').read_text())['retired'])
  self.assertNotIn('apps/day-planner/index.html',(ROOT/'index.html').read_text())
  self.assertTrue((ROOT/catalog['day-planner']['package']).is_file())
  self.assertNotIn('day-planner',{slug for entries in json.loads((ROOT/'placements.json').read_text()).values() for slug in entries})
  self.assertFalse(catalog['focus-queue'].get('retired',False))
 def test_every_app_has_installable_package(self):
  catalog=json.loads((ROOT/'catalog.json').read_text())
  expected={json.loads(p.read_text())['slug'] for p in ROOT.glob('apps/*/app.json')}
  self.assertEqual({a['slug'] for a in catalog},expected)
  for entry in catalog:
   with self.subTest(slug=entry['slug']):
    body=(ROOT/entry['package']).read_bytes()
    self.assertEqual(hashlib.sha256(body).hexdigest(),entry['sha256'])
    package=json.loads(body)
    self.assertEqual(entry.get('prior_fingerprints',[]),prior_fingerprints(ROOT/'packages',entry['slug'],ROOT/entry['package']))
    self.assertEqual(package['slug'],entry['slug']);self.assertEqual(package['name'],entry['name'])
    self.assertFalse(package['public']);self.assertTrue(package['private'])
    self.assertLessEqual(len(package['html'].encode()),256*1024)
    self.assertIn('MIT License',package['html'])
    if entry['slug']=='story-time-library':self.assertIn('const runtimeBase="";',package['html'])
    if entry['slug'] in ('arabic-basics','world-explorer'):self.assertIn('externally hosted',entry['requirements'])
if __name__=='__main__':unittest.main()
