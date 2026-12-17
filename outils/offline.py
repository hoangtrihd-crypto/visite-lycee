"""Assemble la version hors ligne : un seul fichier .html (three.js + données + textures intégrés).
Usage: python3 -I offline.py <dossier web> <three_bundle.js> <sortie.html>"""
import sys, os, json, base64, re
web, bundle, out = sys.argv[1:4]
meta = json.load(open(os.path.join(web, 'map.json')))
if meta.get('sky'):
    for k, f in meta['sky']['faces'].items():
        meta['sky']['faces'][k] = 'data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(web, f), 'rb').read()).decode()
emb = {'map.json': {'t': json.dumps(meta)}, 'points.json': {'t': open(os.path.join(web, 'points.json')).read()},
       'map.txt': {'t': open(os.path.join(web, 'map.txt')).read()}}
for f in sorted(os.listdir(os.path.join(web, 'tex'))):
    if f.startswith('sky_'): continue
    emb['tex/' + f] = {'b': base64.b64encode(open(os.path.join(web, 'tex', f), 'rb').read()).decode()}
split = os.environ.get('SPLIT_DIR')   # gros fichiers : données dans des .js à côté (chargés par <script>, OK en file://)
parts_html = ''
if split:
    os.makedirs(os.path.join(os.path.dirname(out), split), exist_ok=True)
    cur, size, n = {}, 0, 0
    items = list(emb.items()); emb = {k: v for k, v in items if k in ('map.json', 'points.json')}
    for k, v in items:
        if k in emb: continue
        cur[k] = v; size += len(v.get('t') or v.get('b'))
        if size > 18e6 or k == items[-1][0]:
            fn = '%s/donnees%d.js' % (split, n); n += 1
            open(os.path.join(os.path.dirname(out), fn), 'w').write('Object.assign(window.__EMBED, %s);' % json.dumps(cur))
            parts_html += '<script src="%s"></script>\n' % fn; cur, size = {}, 0
    if cur:
        fn = '%s/donnees%d.js' % (split, n)
        open(os.path.join(os.path.dirname(out), fn), 'w').write('Object.assign(window.__EMBED, %s);' % json.dumps(cur))
        parts_html += '<script src="%s"></script>\n' % fn
shim = """<script>
window.__EMBED = %s;
(() => { const of = window.fetch?.bind(window);
  window.fetch = (u, ...a) => { const k = String(u).replace(/^\\.\\//, ''), v = window.__EMBED[k];
    if (!v) return of(u, ...a);
    const body = v.t !== undefined ? v.t : Uint8Array.from(atob(v.b), c => c.charCodeAt(0));
    return Promise.resolve(new Response(body, { status: 200 })); }; })();
</script>""" % json.dumps(emb).replace('</', '<\\/') + "\n" + parts_html
html = open(os.path.join(web, 'index.html')).read()
html = re.sub(r'<script type="importmap">.*?</script>\s*<script type="module" src="game.js"></script>',
              lambda m: shim + '\n<script type="module">\n' + open(bundle).read().replace('</script', '<\\/script') + '\n</script>', html, flags=re.S)
html = html.replace('<title>Visite du lycée en 3D</title>', '<title>Visite du lycée en 3D (hors ligne)</title>')
open(out, 'w').write(html)
print(out, round(os.path.getsize(out) / 1e6, 1), 'Mo')
