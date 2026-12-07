import {readFile, writeFile, mkdir, cp} from 'node:fs/promises';
const assets = {};
for (const file of ['index.html','style.css','client.js','avatar.js']) {
  assets[file] = await readFile('app/'+file,'utf8');
}
const worker=await readFile('worker.js','utf8');
await mkdir('dist/server',{recursive:true});
await mkdir('dist/.openai',{recursive:true});
await cp('.openai/hosting.json','dist/.openai/hosting.json');
await writeFile('dist/server/index.js','const assets = '+JSON.stringify(assets)+';\n'+worker);
