// Construit la visionneuse en un seul fichier HTML (marche en ligne et hors ligne, double-clic).
// Usage : node construire.mjs <dossier node_modules contenant three@0.170 et esbuild> <sortie.html>
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ici = dirname(fileURLToPath(import.meta.url));
const [nm, sortie] = process.argv.slice(2);
const esbuild = createRequire(join(nm, 'x.js'))('esbuild');
const r = await esbuild.build({
  entryPoints: [join(ici, 'main.js')], bundle: true, minify: true, format: 'iife', write: false,
  nodePaths: [nm], loader: { '.wasm': 'binary' },
  plugins: [{ name: 'texte', setup(b) { b.onLoad({ filter: /draco_wasm_wrapper\.js$/ }, (a) => ({ contents: readFileSync(a.path, 'utf8'), loader: 'text' })); } }],
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = readFileSync(join(ici, 'modele.html'), 'utf8').replace('/*__SCRIPT__*/', () => js);
writeFileSync(sortie, html);
console.log(sortie, (html.length / 1024).toFixed(0) + ' Ko');
