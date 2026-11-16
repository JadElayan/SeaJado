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
photo = base64.b64encode(open(os.path.join(root, 'src/assets/product.jpg'), 'rb').read()).decode()
open(os.path.join(root, 'src/data/photo.js'), 'w', encoding='utf8').write("window.MEIYA_PHOTO='data:image/jpeg;base64," + photo + "';\n")

html = rd('src/index.html')
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>\n' + rd('src', m.group(1)) + '</style>', html)
html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + rd('src', m.group(1)).replace('</script', '<\\/script') + '</script>', html)
out = os.path.join(root, 'meiya-office.html')
open(out, 'w', encoding='utf8').write(html)
print('wrote', out, len(html), 'bytes')
