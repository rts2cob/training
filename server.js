const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT || 4173;
const root = __dirname;

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8'
};

function resolvePath(urlPath) {
  const safePath = path.normalize(urlPath).replace(/^([.][.][/\\])+/, '');
  const targetPath = safePath === '/' ? 'index.html' : safePath.replace(/^[/\\]/, '');
  return path.join(root, targetPath);
}

http.createServer((request, response) => {
  const requestPath = resolvePath(request.url || '/');

  fs.readFile(requestPath, (error, content) => {
    if (error) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Not found');
      return;
    }

    const extension = path.extname(requestPath).toLowerCase();
    response.writeHead(200, {
      'Content-Type': contentTypes[extension] || 'application/octet-stream'
    });
    response.end(content);
  });
}).listen(port, () => {
  process.stdout.write(`Vehicle telemetry app running at http://127.0.0.1:${port}\n`);
});