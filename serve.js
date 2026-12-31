// Local preview. Like GitHub Pages, it serves /shapes from shapes.html.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, 'site');
const port = Number(process.env.PORT ?? 8000);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  const name = path.endsWith('/') ? `${path}index.html` : path;
  for (const file of [name, `${name}.html`]) {
    try {
      const body = await readFile(join(root, file));
      res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
      return;
    } catch { /* try the next name */ }
  }
  res.writeHead(404, { 'content-type': types['.html'] }).end(await readFile(join(root, '404.html')));
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
