#!/usr/bin/env python3
"""Build meiya-office.html (one self-contained file) from src/.

Edit the files in src/ (src/index.html opens directly in a browser too), then run:
    python3 tools/bundle.py
It also regenerates src/data/drafts.js (from the markdown files) and src/data/photo.js (from src/assets/product.jpg).
"""
import base64, json, os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda *p: open(os.path.join(root, *p), encoding='utf8').read()

# generated data files
drafts = {'art': rd('streams-art-scent-gifting.md'), 'styling': rd('streams-styling-studio.md'),
          'research': rd('research', '2026-11-16-competitor-research.md'), 'playbook': rd('research', 'playbook-v1.md')}
open(os.path.join(root, 'src/data/drafts.js'), 'w', encoding='utf8').write('window.MEIYA_DRAFTS=' + json.dumps(drafts, ensure_ascii=False).replace('</', '<\\/') + ';\n')
briefs = [json.load(open(os.path.join(root, 'briefs', f), encoding='utf8')) for f in sorted(os.listdir(os.path.join(root, 'briefs'))) if f.endswith('.json')] if os.path.isdir(os.path.join(root, 'briefs')) else []
def data_file(n):
    try:
        return json.load(open(os.path.join(root, 'src/data', n), encoding='utf8'))
    except Exception:
        return {}
shared = {'products': data_file('products.json'), 'branding': data_file('branding.json'), 'tools': data_file('tool-status.json'), 'decisions': data_file('decisions.json')}
open(os.path.join(root, 'src/data/briefs.js'), 'w', encoding='utf8').write('window.MEIYA_BRIEFS=' + json.dumps(briefs, ensure_ascii=False).replace('</', '<\\/') + ';\nwindow.MEIYA_DATA=' + json.dumps(shared, ensure_ascii=False).replace('</', '<\\/') + ';\n')
photo = base64.b64encode(open(os.path.join(root, 'src/assets/product.jpg'), 'rb').read()).decode()
open(os.path.join(root, 'src/data/photo.js'), 'w', encoding='utf8').write("window.MEIYA_PHOTO='data:image/jpeg;base64," + photo + "';\n")

# keep the <script> list in src/index.html in sync with the files in src/js
import glob
idx = rd('src/index.html')
tags = ''.join('<script src="%s"></script>\n' % p for p in ['data/photo.js', 'data/drafts.js', 'data/briefs.js'] + sorted('js/' + os.path.basename(f) for f in glob.glob(os.path.join(root, 'src/js/*.js'))))
idx = re.sub(r'(<script src="[^"]+"></script>\n)+', lambda m: tags, idx, count=1)
open(os.path.join(root, 'src/index.html'), 'w', encoding='utf8').write(idx)
html = idx
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>\n' + rd('src', m.group(1)) + '</style>', html)
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + rd('src', m.group(1)).replace('</script', '<\\/script') + '</script>', html)
out = os.path.join(root, 'meiya-office.html')
open(out, 'w', encoding='utf8').write(html)
print('wrote', out, len(html), 'bytes')
