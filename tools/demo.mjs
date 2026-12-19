import { createServer } from 'node:http';
import sirv from 'sirv';

const page = sirv('demo/icon-string', { dev: true });
const icons = sirv('dist/iconify', { dev: true });
const physics = sirv('node_modules/matter-js/build', { dev: true });
const server = createServer((req, res) => {
  const path = req.url.split('?')[0];
  if (path === '/matter.min.js') return physics(req, res);
  if (path === '/pixel.json' || path === '/smooth.json') return icons(req, res);
  page(req, res);
});
server.listen(Number(process.env.PORT || 4391), '127.0.0.1', () => {
  console.log(`Icon String running at http://127.0.0.1:${server.address().port}/`);
});
