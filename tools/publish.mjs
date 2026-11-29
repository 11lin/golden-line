// Copies the single-file build to the project root so index.html runs on a double click.
import fs from 'node:fs';
import path from 'node:path';

const from = path.resolve('dist/index.html');
const to = path.resolve('index.html');
let html = fs.readFileSync(from, 'utf8');
if (/<script[^>]+src=/i.test(html) || /<link[^>]+href="(?!data:)/i.test(html)) {
  throw new Error('build is not self-contained: found an external script or stylesheet reference');
}
html = html.replace('<!doctype html>', '<!doctype html>\n<!-- Built file. Edit src/ and run `pnpm build`. -->');
fs.writeFileSync(to, html);
console.log(`[publish] index.html ${(fs.statSync(to).size / 1024 / 1024).toFixed(2)} MB`);
