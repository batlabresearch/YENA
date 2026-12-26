# Writes sw.js (the list of files that are kept offline and its version). Run it after every change: python tools/pack.py
import os,hashlib,json
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
skip=('licenses/','tools/','.','share'); files=sorted(os.path.relpath(os.path.join(d,f),'.').replace(os.sep,'/') for d,_,fs in os.walk('.') if '.git' not in d.split(os.sep) for f in fs)
keep=[f for f in files if not f.startswith(skip) and f not in ('README.md','sw.js')]; h=hashlib.sha256()
for f in keep: b=open(f,'rb').read(); h.update(f.encode()+b'\0'+(b if f.endswith(('.ttf','.woff','.webp','.mp4','.png')) else b.replace(b'\r\n',b'\n')))
open('sw.js','w',encoding='utf8',newline='\n').write(f"""// Keeps the market page on the device so it opens without internet. Written by tools/pack.py; V changes whenever a file changes.
const V = 'helper-market-{h.hexdigest()[:10]}';
const FILES = {json.dumps(['./']+keep)};
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, {{ cache: 'reload' }})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('helper-market-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
/** Films are asked for in pieces: cut the piece out of the kept file. */
async function piece(r, range) {{
  const b = await r.blob(), m = /bytes=(\\d*)-(\\d*)/.exec(range), a = m[1] ? +m[1] : b.size - +m[2], z = m[1] && m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1;
  return new Response(b.slice(a, z + 1), {{ status: 206, headers: {{ 'Content-Type': r.headers.get('Content-Type') ?? 'video/mp4', 'Content-Range': `bytes ${{a}}-${{z}}/${{b.size}}`, 'Content-Length': z - a + 1, 'Accept-Ranges': 'bytes' }} }});
}}
self.addEventListener('fetch', e => {{
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return; const range = e.request.headers.get('range');
  e.respondWith(caches.open(V).then(c => c.match(e.request.url, {{ ignoreSearch: true }})).then(r => !r ? fetch(e.request) : range ? piece(r, range) : r));
}});
"""); print(len(keep),'files,',sum(os.path.getsize(f) for f in keep)//1024,'KB')
