import unittest,tempfile,json
from pathlib import Path
from publish import main
from publish import prepare,validate_url
class PublisherTests(unittest.TestCase):
 def test_browser_package(self):
  with tempfile.TemporaryDirectory() as directory:
   path=Path(directory)/"app.json"
   self.assertEqual(main(["shopping-list","--server","http://localhost:8080","--output",str(path)]),0)
   package=json.loads(path.read_text());self.assertTrue(package["private"]);self.assertFalse(package["public"])
   self.assertIn("clear-wrap",package["html"])
 def test_create_private(self):
  p=prepare('fact-cards','create',False,None);self.assertTrue(p['private']);self.assertFalse(p['public'])
 def test_edit_preserves_visibility(self):
  p=prepare('fact-cards','edit',False,None);self.assertNotIn('public',p);self.assertNotIn('private',p)
 def test_arabic_assets(self):
  with self.assertRaises(ValueError):prepare('arabic-basics','create',False,None)
  p=prepare('arabic-basics','create',False,'https://example.test/audio/')
  self.assertIn('const audioBase="https://example.test/audio/";',p['html'])
 def test_world_and_story_servers(self):
  with self.assertRaises(ValueError):prepare('world-explorer','create',False,None)
  p=prepare('world-explorer','create',False,'https://example.test/scenes/')
  self.assertIn('const imageBase="https://example.test/scenes/";',p['html'])
  p=prepare('story-time-library','create',True,None,'https://own.example')
  self.assertIn('const runtimeBase="https://own.example";',p['html'])
 def test_url_safety(self):
  for url in ['http://example.test','https://user:secret@example.test','https://example.test/?token=secret']:
   with self.assertRaises(ValueError):validate_url(url)
  self.assertEqual(validate_url('http://localhost:8080/'),'http://localhost:8080')
 def test_unknown_slug_and_visibility(self):
  with self.assertRaises(ValueError):prepare('../secret','create',False,None)
  with self.assertRaises(ValueError):prepare('fact-cards','edit',True,None)
if __name__=='__main__':unittest.main()
