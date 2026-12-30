const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const siteRoot = __dirname;
const sitePort = Number(process.argv[2] || 8000);
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png'
};

http.createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400).end('Bad request');
    return;
  }

  const requestedPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const fullPath = path.resolve(siteRoot, requestedPath);
  if (fullPath !== siteRoot && !fullPath.startsWith(`${siteRoot}${path.sep}`)) {
    response.writeHead(403).end('Forbidden');
    return;
  }

  fs.stat(fullPath, (error, stats) => {
    if (error || !stats.isFile()) {
      response.writeHead(404).end('Not found');
      return;
    }
    response.writeHead(200, { 'Content-Type': mimeTypes[path.extname(fullPath).toLowerCase()] || 'application/octet-stream' });
    if (request.method === 'HEAD') response.end();
    else fs.createReadStream(fullPath).pipe(response);
  });
}).listen(sitePort, () => {
  console.log(`Sri Saraswathi Sound Service site: http://localhost:${sitePort}`);
});
