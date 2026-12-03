from pathlib import Path
from collections import Counter
import json,re,subprocess
ROOT=Path(__file__).parent
facts=json.loads((ROOT/'fact-library.json').read_text())
assert Counter(c[0] for c in facts)=={c:1000 for c in ['Animals','Earth','Space','World history']}
assert len({c[2] for c in facts})==4000,'Duplicate questions'
assert all(re.fullmatch(r'https://www.wikidata.org/wiki/Q\d+',c[5]) for c in facts)
assert all(c[2] and c[3] and c[4] for c in facts)
print('PASS: fact content')
