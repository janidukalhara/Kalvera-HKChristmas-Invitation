import http from 'node:http';
import path from 'node:path';
import { createReadStream } from 'node:fs';
import { readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./dist/', import.meta.url));
const files = new Map();
async function index(folder) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const diskPath = path.join(folder, entry.name);
    if (entry.isDirectory()) await index(diskPath);
    if (entry.isFile()) files.set('/' + path.relative(root,diskPath).split(path.sep).join('/'), diskPath);
  }
}
await index(root);
files.set('/', files.get('/index.html'));
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.jpg':'image/jpeg',
  '.mp4':'video/mp4', '.mp3':'audio/mpeg', '.glb':'model/gltf-binary', '.ics':'text/calendar; charset=utf-8', '.txt':'text/plain; charset=utf-8' };
const server = http.createServer(async (req,res) => {
  try {
    if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405,{Allow:'GET, HEAD'}).end(); return; }
    const file = files.get(new URL(req.url,'http://localhost').pathname);
    if (!file) { res.writeHead(404).end(); return; }
    const { size } = await stat(file);
    const headers = { 'Content-Type':types[path.extname(file)] || 'application/octet-stream', 'Cache-Control':'no-cache','Accept-Ranges':'bytes' };
    let start = 0, end = size - 1, status = 200;
    if (req.headers.range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (!match || !(match[1] || match[2])) { res.writeHead(416,{'Content-Range':'bytes */'+size}).end(); return; }
      start = match[1] ? Number(match[1]) : Math.max(0,size-Number(match[2]));
      end = match[1] && match[2] ? Math.min(end,Number(match[2])) : end;
      if (start > end || start >= size) { res.writeHead(416,{'Content-Range':'bytes */'+size}).end(); return; }
      status = 206;
      headers['Content-Range'] = 'bytes '+start+'-'+end+'/'+size;
    }
    res.writeHead(status,{ ...headers,'Content-Length':end-start+1 });
    if (req.method === 'HEAD' || !size) { res.end(); return; }
    const stream = createReadStream(file,{start,end});
    res.on('close',()=>stream.destroy());
    stream.on('error',()=>res.destroy());
    stream.pipe(res);
  } catch { if (!res.headersSent) res.writeHead(500); res.end(); }
});
const port = Number(process.argv[2] || 4173);
server.on('error',error => { console.error(error.code === 'EADDRINUSE' ? 'Port in use. Try node preview.mjs 4174' : error.message); process.exitCode=1; });
server.listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+server.address().port+' in your browser. Press Ctrl+C to stop.'));
