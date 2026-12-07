import {mkdir,copyFile,rm,cp} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url)),out=resolve(root,'_site');
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
for(const name of ['index.html','style.css','client.js','avatar.js','transport.js','config.js','.nojekyll','robots.txt'])await copyFile(resolve(root,name),resolve(out,name));
await cp(resolve(root,'manage-site'),resolve(out,'manage-site'),{recursive:true});
console.log('GitHub Pages files ready in _site/ (no database or server secrets).');
