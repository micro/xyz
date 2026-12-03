from pathlib import Path
from collections import Counter
import json,re,subprocess
ROOT=Path(__file__).parent
items=json.loads((ROOT/'arabic-library.json').read_text())
assert len(items)==600
assert set(Counter(i[0] for i in items).values())=={100}
assert len(set(i[1] for i in items))==600,'Duplicate Arabic entries'
assert all(re.search('[\u0600-\u06ff]',i[1]) and i[2] and i[3] for i in items)
manifest=json.loads((ROOT/'arabic-audio-manifest.json').read_text())
assert set(manifest)=={i[1] for i in items}
for file in {v[0] for v in manifest.values()}:
 path=ROOT/'arabic-audio'/file
 duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(path)]))
 segments=sorted((v[1],v[2]) for v in manifest.values() if v[0]==file)
 assert len(segments)==100
 assert all(0<=a<b<=duration for a,b in segments)
 assert all(a[1]<b[0] for a,b in zip(segments,segments[1:]))
 print(file,'100 non-overlapping playable segments',duration)
print('PASS: 600 unique Arabic entries; 100 per category; all audio segments valid.')
