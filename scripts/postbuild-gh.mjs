// Après le build GitHub Pages : copie index.html en 404.html pour que les
// routes profondes (React Router) soient servies par le SPA sur GitHub Pages.
import { copyFileSync, existsSync } from 'node:fs';

if (!existsSync('dist/index.html')) {
  throw new Error('dist/index.html introuvable : lancer le build d\'abord.');
}

copyFileSync('dist/index.html', 'dist/404.html');
console.log('dist/404.html créé (repli SPA GitHub Pages).');
