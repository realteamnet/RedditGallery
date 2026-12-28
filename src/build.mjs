// Builds ../dist/WebGalleryView.user.js from this folder. Run it from here (npm run build):
//   node build.mjs            one build
//   node build.mjs --watch    rebuild on every change
// esbuild and sass are installed globally (npm i -g esbuild sass); there is no node_modules here.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(here);
const globalRequire = createRequire(path.join(execSync('npm root -g').toString().trim(), 'x.js'));
const esbuild = globalRequire('esbuild');
const sass = globalRequire('sass');

const ENTRY = path.join(here, 'WebGalleryView.user.ts');
const OUT = path.join(root, 'dist/WebGalleryView.user.js');

// The userscript header is the comment at the top of the entry file. The version comes
// from package.json, so there is one place to change it.
function header() {
  const src = readFileSync(ENTRY, 'utf8').replace(/\r\n/g, '\n');
  const block = /\/\/ ==UserScript==\n[\s\S]*?\/\/ ==\/UserScript==/.exec(src);
  if (!block) throw new Error('no userscript header in ' + ENTRY);
  const { version } = JSON.parse(readFileSync(path.join(here, 'package.json'), 'utf8'));
  if (/^\/\/ @version\b/m.test(block[0])) throw new Error('@version belongs in package.json, not in the header');
  return block[0].replace(/^(\/\/ @namespace[^\n]*\n)/m, `$1// @version      ${version}\n`) + '\n';
}

// .scss is compiled and .html read; both arrive in the code as a string.
const assets = {
  name: 'assets',
  setup(build) {
    build.onLoad({ filter: /\.scss$/ }, (args) => {
      const out = sass.compile(args.path, { style: 'compressed', charset: false });
      return { contents: out.css, loader: 'text', watchFiles: out.loadedUrls.map((u) => fileURLToPath(u)) };
    });
    build.onLoad({ filter: /\.html$/ }, (args) => ({ contents: readFileSync(args.path, 'utf8').replace(/\r\n/g, '\n'), loader: 'text' }));
  },
};

const options = {
  absWorkingDir: root,
  entryPoints: [ENTRY],
  outfile: OUT,
  bundle: true,
  format: 'iife',
  target: 'es2020',
  charset: 'utf8',
  legalComments: 'none',
  plugins: [assets],
  logLevel: 'info',
};

mkdirSync(path.dirname(OUT), { recursive: true });
if (process.argv.includes('--watch')) {
  // The header is read once: restart the watch after changing it or the version.
  const ctx = await esbuild.context({ ...options, banner: { js: header() } });
  await ctx.watch();
} else {
  await esbuild.build({ ...options, banner: { js: header() } });
}
