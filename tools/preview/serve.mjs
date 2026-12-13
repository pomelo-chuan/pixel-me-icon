import { createServer } from 'node:http';
import sirv from 'sirv';

const port = Number(process.env.PORT || 4390);
const server = createServer(sirv('preview', { dev: true }));
server.listen(port, '127.0.0.1', () => {
  console.log(`Pixel Me Icon Preview running at http://127.0.0.1:${server.address().port}/`);
});
