import base64
import json

src = {v + str(s): 'data:image/png;base64,' + base64.b64encode(open(f'{v}{s}.png', 'rb').read()).decode()
       for v in ('front', 'back') for s in (1, 2, 3)}
open('index.html', 'w').write(open('template.html').read().replace('__SHEETS__', json.dumps(src)))
