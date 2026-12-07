import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {Readable} from 'node:stream';
import {fileURLToPath} from 'node:url';
import {resolve,extname} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const index=process.argv.indexOf('--port');
const port=Number(index>=0?process.argv[index+1]:process.env.PORT??3000);
const fixtures=process.argv.includes('--fixtures');
let fixture;
if(fixtures){
 fixture=(await import('../tests/fixture.mjs')).fixture();
 for(const [i,nickname] of ['미리보기 친구','미리보기 친구 2'].entries()){
  const client=fixture.client();await client.request('enter','POST',{nickname,password:'preview-only-2027'});
  await client.request('portrait','POST',{message:'미리보기 전용 졸업 메시지입니다.',avatar:{character:i?0:4,pose:17,extra:16}});
 }
}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.txt':'text/plain; charset=utf-8'};
http.createServer(async(incoming,outgoing)=>{
 try{
  const origin='http://'+incoming.headers.host,url=new URL(incoming.url,origin);
  if(url.pathname.startsWith('/_api/')&&fixture){
   const headers=new Headers(incoming.headers);headers.set('Origin',origin);
   const init={method:incoming.method,headers};
   if(!['GET','HEAD'].includes(incoming.method)){init.body=Readable.toWeb(incoming);init.duplex='half';}
   const response=await fixture.gateway.fetch(new Request('https://gateway.test'+url.pathname.slice(5),init),{ALLOWED_ORIGINS:origin});
   outgoing.writeHead(response.status,Object.fromEntries(response.headers));if(response.body)Readable.fromWeb(response.body).pipe(outgoing);else outgoing.end();return;
  }
  if(url.pathname==='/__phone-check'){
   const width=[320,390,430].includes(Number(url.searchParams.get('w')))?Number(url.searchParams.get('w')):390;
   outgoing.writeHead(200,{'Content-Type':types['.html']});
   outgoing.end('<!doctype html><html lang="ko"><meta charset="utf-8"><title>휴대폰 화면 점검</title><style>body{background:#e7e9ec;display:grid;justify-items:center;gap:12px;font:16px sans-serif}nav{display:flex;gap:14px}iframe{width:'+width+'px;height:800px;border:1px solid #bbb;border-radius:16px;background:white}</style><nav><a href="?w=320">320px</a><a href="?w=390">390px</a><a href="?w=430">430px</a></nav><iframe src="/yearbook/" title="휴대폰 졸업앨범"></iframe></html>');return;
  }
  if(url.pathname==='/'){outgoing.writeHead(302,{Location:'/yearbook/'});outgoing.end();return;}
  if(!url.pathname.startsWith('/yearbook/')){outgoing.writeHead(404);outgoing.end();return;}
  let path=decodeURIComponent(url.pathname.slice(10));
  if(!path||path.endsWith('/'))path+='index.html';
  if(path==='config.js'&&fixtures){
   const config={schoolName:'역곡고등학교',apiBaseUrl:origin+'/_api',existingSiteUrl:'https://yeokgok-last-page-2027.silkysloth39.chatgpt.site/',releaseAt:'2027-01-06T00:00:00+09:00',rememberLogin:true};
   outgoing.writeHead(200,{'Content-Type':types['.js'],'Cache-Control':'no-store'});outgoing.end('export default '+JSON.stringify(config)+';');return;
  }
  // Only the static publishing allowlist is exposed, never original source or fixtures.
  if(!['index.html','style.css','client.js','avatar.js','transport.js','config.js','.nojekyll','robots.txt','manage-site/index.html'].includes(path)){outgoing.writeHead(404);outgoing.end();return;}
  const full=resolve(root,path);await stat(full);outgoing.writeHead(200,{'Content-Type':types[extname(path)]??'text/plain','Cache-Control':'no-store'});outgoing.end(await readFile(full));
 }catch{if(!outgoing.headersSent)outgoing.writeHead(500);outgoing.end('Preview request failed.');}
}).listen(port,'0.0.0.0',()=>console.log('Preview listening on '+port+'; fixtures='+fixtures));
