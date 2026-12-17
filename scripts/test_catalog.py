import hashlib,json,unittest
from pathlib import Path
from catalog_packages import prior_fingerprints,source_fingerprint
ROOT=Path(__file__).resolve().parents[1]
class CatalogTests(unittest.TestCase):
 def test_retired_discovery_preserves_packages_and_pages(self):
  entries=json.loads((ROOT/'catalog.json').read_text())
  retired=set(json.loads((ROOT/'scripts/retired-apps.json').read_text()))
  self.assertEqual({e['slug'] for e in entries if e.get('retired')},retired)
  index=(ROOT/'index.html').read_text()
  for entry in entries:
   if entry['slug'] in retired:
    self.assertNotIn('href="'+entry['path']+'"',index)
    self.assertFalse(entry.get('placements'))
    self.assertFalse(entry.get('superseded_by'))
    self.assertTrue((ROOT/entry['path']).is_file())
    self.assertTrue((ROOT/entry['package']).is_file())
   elif not entry.get('superseded_by'):
    self.assertIn('href="'+entry['path']+'"',index)
 def test_source_fingerprint_encoding(self):
  self.assertEqual(source_fingerprint({'name':'A','description':'é','tags':'','html':'<p>✓</p>','icon':''}),'a0d3fc42790f49cd4394cb118d2acc79b1e5bab49605f9232a9ec505f01a7df0')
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
