import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {fixture} from './fixture.mjs';
import {createGateway} from '../server/gateway.js';
import {createApiClient} from '../transport.js';

test('Pages clients retain login, private stickers, profiles, scheduled messages and admin backup through the real app',async t=>{
 const f=fixture();t.after(()=>f.db.close());const alice=f.client(),bob=f.client(),eve=f.client(),admin=f.client();
 await alice.request('enter','POST',{nickname:'아리',password:'fixture-password-2027'});
 await bob.request('enter','POST',{nickname:'보미',password:'fixture-password-2027'});
 await eve.request('enter','POST',{nickname:'하늘',password:'fixture-password-2027'});
 const aliceStatus=await alice.request('status'),bobStatus=await bob.request('status');
 assert.equal(aliceStatus.joined,true);assert.equal(aliceStatus.opened,false);
 assert.match(alice.storage.getItem('yearbook-session'),/^[a-f0-9]{48}$/);
 const portrait={message:'공개 전에는 아리만 읽는 졸업 메시지',avatar:{character:4,pose:17,extra:16},stickers:['♥']};
 await alice.request('portrait','POST',portrait);
 await bob.request('portrait','POST',{...portrait,message:'보미의 메시지'});
 const a=(await alice.request('me')).portrait;
 assert.equal(a.data.name,'아리');assert.equal(a.data.avatar.pose,17);
 await assert.rejects(bob.request('entry/'+a.id),error=>error.status===423);
 assert.ok(!JSON.stringify(await bob.request('album')).includes(portrait.message));
 await alice.request('feelings','POST',{recipient:bobStatus.person,kind:'thanks',message:'함께해서 고마워'});
 assert.equal((await bob.request('feelings'))[0].message,'함께해서 고마워');
 assert.deepEqual(await eve.request('feelings'),[]);
 const people=await eve.request('people');
 assert.equal(people.find(x=>x.id===bobStatus.person).stickerCount,1);
 assert.ok(!JSON.stringify(people).includes('함께해서 고마워'));
 await bob.request('account','PATCH',{name:'새 보미'});
 assert.equal((await bob.request('me')).portrait.data.name,'새 보미');
 const second=f.client();await second.request('enter','POST',{nickname:'새 보미',password:'fixture-password-2027'});
 assert.equal((await second.request('status')).person,bobStatus.person);
 await assert.rejects(eve.request('admin'),error=>error.status===403);
 await admin.request('admin-login','POST',{code:f.env.ADMIN_CODE});
 assert.equal((await admin.request('status')).admin,true);
 const backup=await admin.request('admin/backup','POST',{});
 assert.equal(backup.backup.format,'yeokgok/1');assert.ok(!JSON.stringify(backup).includes(portrait.message));
 await admin.request('admin/settings','POST',{release:'2000-01-06T00:00'});
 assert.equal((await bob.request('entry/'+a.id)).data.message,portrait.message);
 await bob.request('entry/'+a.id+'/react','POST',{emoji:'👏'});
 await bob.request('entry/'+a.id+'/react','POST',{emoji:'👏'});
 assert.equal((await eve.request('entry/'+a.id)).reactions[0].count,1);
 await bob.request('entry/'+a.id+'/report','POST',{reason:'테스트 신고'});
 const report=(await admin.request('admin')).reports[0];
 assert.equal((await admin.request('admin/report-view','POST',{id:report.id})).data.message,portrait.message);
 await admin.request('admin/moderate','POST',{id:a.id,action:'hide'});
 assert.ok(!(await eve.request('album')).some(x=>x.id===a.id));
 await admin.request('admin/moderate','POST',{id:a.id,action:'show'});
 for(const retired of ['group','letter','inbox','award','board','votes','play/hub'])await assert.rejects(alice.request(retired),error=>error.status===410);
 await admin.request('admin/restore','POST',backup);
 await assert.rejects(bob.request('status').then(status=>{if(!status.joined)throw Object.assign(new Error(),{status:401})}),error=>error.status===401);
 await bob.request('enter','POST',{nickname:'새 보미',password:'fixture-password-2027'});
 assert.equal((await bob.request('feelings')).length,1);
 await bob.request('logout','POST');assert.equal(bob.storage.getItem('yearbook-session'),null);
 assert.equal((await bob.request('status')).joined,false);
 assert.ok(f.upstreamRequests.some(request=>request.headers.get('Cookie')?.startsWith('album_session=')));
 for(const request of f.upstreamRequests){assert.equal(request.headers.get('Origin'),'https://yeokgok-last-page-2027.silkysloth39.chatgpt.site');assert.equal(request.headers.get('Authorization'),null);}
});

test('CORS, authentication, errors and request limits do not turn the gateway into an open proxy',async t=>{
 const f=fixture();t.after(()=>f.db.close());
 const request=(path,options={})=>f.gateway.fetch(new Request('https://gateway.test'+path,{...options,headers:{Origin:f.origin,...options.headers}}),f.gatewayEnv);
 const preflight=await request('/api/portrait',{method:'OPTIONS',headers:{'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'authorization,content-type'}});
 assert.equal(preflight.status,204);assert.equal(preflight.headers.get('Access-Control-Allow-Origin'),f.origin);
 assert.equal(preflight.headers.get('Access-Control-Allow-Credentials'),null);
 const badOrigin=await request('/api/status',{headers:{Origin:'https://attacker.test'}});
 assert.equal(badOrigin.status,403);assert.equal(badOrigin.headers.get('Access-Control-Allow-Origin'),null);
 assert.equal((await request('/api/status',{headers:{Authorization:'Bearer malformed'}})).status,401);
 assert.equal((await request('/api/admin')).status,401);
 assert.equal((await request('/api/status?url=https://attacker.test')).status,404);
 assert.equal((await request('/api/not-a-real-operation')).status,404);
 assert.equal((await request('/api/portrait',{method:'POST',headers:{'Content-Type':'application/json'},body:'x'.repeat(32001)})).status,413);
 const login=await f.fetcher('https://gateway.test/api/enter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nickname:'세션 검사',password:'fixture-password-2027'})});
 assert.equal(login.headers.get('Set-Cookie'),null);assert.match((await login.json()).sessionToken,/^[a-f0-9]{48}$/);
 const redirected=createGateway(async()=>new Response(null,{status:302,headers:{Location:'https://elsewhere.test'}}));
 assert.equal((await redirected.fetch(new Request('https://gateway.test/api/status',{headers:{Origin:f.origin}}),f.gatewayEnv)).status,502);
 const unavailable=createGateway(async()=>{throw new Error('fixture only')});
 const result=await unavailable.fetch(new Request('https://gateway.test/api/status',{headers:{Origin:f.origin}}),f.gatewayEnv);
 assert.equal(result.status,502);assert.equal(result.headers.get('Access-Control-Allow-Origin'),f.origin);
});

test('configuration errors are explicit and no request is sent to a guessed server',async()=>{
 let count=0;const fetchImpl=async()=>{count++;throw new Error()};
 for(const url of ['', 'http://unsafe.example', 'https://name:password@example.com', 'https://example.com/?token=x']){
  const client=createApiClient({backendUrl:url,fetchImpl});assert.equal(client.configured,false);await assert.rejects(client.request('status'),/서버 연결/);
 }
 assert.equal(count,0);
 assert.equal(createApiClient({backendUrl:'http://localhost:3000',fetchImpl}).configured,true);
});

test('assets work from repository subpaths and an explicit static admin directory',async()=>{
 for(const file of ['index.html','manage-site/index.html']){
  const url=new URL('../'+file,import.meta.url),source=await readFile(url,'utf8');
  for(const [,path] of source.matchAll(/(?:href|src)="([^"]+)"/g)){
   assert.ok(!path.startsWith('/'),file+' has root-relative asset '+path);await access(new URL(path,url));
  }
 }
 const source=await readFile(new URL('../client.js',import.meta.url),'utf8');
 assert.ok(source.includes('createApiClient'));assert.ok(!source.includes("fetch('/api/"));
 assert.ok(!source.includes("['fourcut','"));assert.ok(!source.includes("['letter','"));
});
