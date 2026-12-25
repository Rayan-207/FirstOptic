// Local server, no packages needed: node serve.mjs   (camera works because localhost counts as secure)
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { exec } from 'node:child_process';
const root = path.dirname(fileURLToPath(import.meta.url)); let port = +process.env.PORT || 3000;
const type = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm' };
const srv = http.createServer(async (q, r) => {
  try {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!f.startsWith(root + path.sep)) throw 0;
    const b = await readFile(f), t = type[path.extname(f).toLowerCase()] || 'application/octet-stream'; r.writeHead(200, { 'Content-Type': /text|json/.test(t) ? t + '; charset=utf-8' : t, 'Cache-Control': 'no-store' }); r.end(b);
  } catch { r.writeHead(404); r.end('Not found'); }
});
srv.on('error', e => { if (e.code === 'EADDRINUSE') srv.listen(++port, 'localhost'); else throw e; });
srv.on('listening', () => { const u = `http://localhost:${port}`; console.log(`\n  First Optic: ${u}\n  Press Ctrl+C to stop.\n`); if (process.platform === 'win32' && !process.env.NO_OPEN) exec(`start "" "${u}"`); });
srv.listen(port, 'localhost');
