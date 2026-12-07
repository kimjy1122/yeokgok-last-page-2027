import http from 'node:http';
import {Readable} from 'node:stream';
import {connect} from './sqlite.mjs';
import worker from './dist/server/index.js';
const {JOIN_CODE,ADMIN_CODE,APP_PEPPER}=process.env;
if(!JOIN_CODE||!ADMIN_CODE||!APP_PEPPER)throw new Error('Set JOIN_CODE, ADMIN_CODE and APP_PEPPER before running the album.');
const env={JOIN_CODE,ADMIN_CODE,APP_PEPPER,DB:connect(process.env.ALBUM_DB??'album.sqlite')};
http.createServer(async(incoming,outgoing)=>{
  try{
    const headers=new Headers(incoming.headers);
    headers.delete('cf-connecting-ip');
    headers.set('cf-connecting-ip',incoming.socket.remoteAddress);
    const proto=headers.get('x-forwarded-proto')==='https'?'https':'http';
    const url=proto+'://'+headers.get('host')+incoming.url;
    const init={method:incoming.method,headers};
    if(!['GET','HEAD'].includes(incoming.method)){init.body=Readable.toWeb(incoming);init.duplex='half';}
    const res=await worker.fetch(new Request(url,init),env);
    outgoing.writeHead(res.status,Object.fromEntries(res.headers));
    if(res.body)Readable.fromWeb(res.body).pipe(outgoing);else outgoing.end();
  }catch{if(!outgoing.headersSent)outgoing.writeHead(500);outgoing.end();}
}).listen(Number(process.env.PORT??3000),process.env.ALBUM_BIND??'127.0.0.1');
