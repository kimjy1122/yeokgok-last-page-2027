import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {connect} from './sqlite.mjs';
import worker from './dist/server/index.js';

test('nickname entry, retired features, private stickers and persistent accounts',async t=>{
  const scratch=mkdtempSync(join(tmpdir(),'yearbook-'));
  const file=join(scratch,'isolated.sqlite');
  const env={DB:connect(file),JOIN_CODE:'test-participation',ADMIN_CODE:'admin-fixture-secret',APP_PEPPER:'local-tests-only'};
  t.after(()=>{env.DB.close();rmSync(scratch,{recursive:true,force:true});});
  const origin='https://album.test';
  const browser=()=>{
    let cookie='';
    return async(path,method='GET',data,code=200)=>{
      const request=new Request(origin+'/api/'+path,{method,headers:{Origin:origin,Cookie:cookie,'Content-Type':'application/json'},
        body:method==='GET'||data===undefined?undefined:JSON.stringify(data)});
      const response=await worker.fetch(request,env),value=await response.json();
      assert.ok((Array.isArray(code)?code:[code]).includes(response.status),path+' expected '+code+' got '+response.status+' '+JSON.stringify(value));
      assert.equal(response.headers.get('Cache-Control'),'no-store');
      if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0];
      return value;
    };
  };
  const alice=browser(),bob=browser(),eve=browser(),admin=browser(),otherDevice=browser();
  const password='fixture-password-24';
  const enter=(client,nickname,code=201)=>client('enter','POST',{nickname,password},code);
  const portrait=(name,message)=>({name,message,avatar:{character:19,hair:20,pose:23,face:20,makeup:9,wear:12,extra:16},stickers:['♥']});
  await eve('people','GET',undefined,401);
  await enter(alice,'아리');
  const aliceId=(await alice('status')).person;
  assert.equal((await alice('status')).opened,false);
  // Existing accounts created with a separate ID still enter by their display nickname.
  await bob('signup','POST',{code:env.JOIN_CODE,login:'bob',name:'보미',password},201);
  await enter(eve,'하늘 ☁');
  await otherDevice('enter','POST',{nickname:'아리',password:'wrong-password'},403);
  assert.equal((await eve('people')).length,3);
  await otherDevice('enter','POST',{nickname:'새 친구',password:'short'},400);
  await Promise.all([
    alice('portrait','POST',portrait('위조 이름','공개일 전 비밀 졸업 메시지')),
    bob('portrait','POST',portrait('보미','보미의 메시지'))
  ]);
  const a=(await alice('me')).portrait.id,b=(await bob('me')).portrait.id;
  assert.equal((await alice('me')).portrait.data.name,'아리');
  assert.equal((await eve('album')).length,2);
  await eve('entry/'+a,'GET',undefined,423);
  await bob('entry/'+a,'DELETE',undefined,404);
  await bob('entry/'+a,'PATCH',portrait('위조','메시지'),404);
  for(const endpoint of ['votes','board','award','play/hub','play/create','group','letter','inbox']){
    await alice(endpoint,'GET',undefined,410);
    await alice(endpoint,'POST',{},410);
  }
  const retiredIds=[];
  for(const kind of ['board','letter']){
    const id=randomUUID();retiredIds.push(id);
    await env.DB.prepare('INSERT INTO entries(id,kind,author,data,created,modified) VALUES(?,?,?,?,?,?)')
      .bind(id,kind,aliceId,JSON.stringify({message:'기존 보관 기록'}),Date.now(),Date.now()).run();
    await alice('entry/'+id,'GET',undefined,410);
  }
  const recipient=(await bob('status')).person;
  await alice('feelings','POST',{recipient,kind:'thanks',message:'함께해서 고마워'},201);
  assert.equal((await bob('feelings'))[0].message,'함께해서 고마워');
  assert.deepEqual(await eve('feelings'),[]);
  const people=await eve('people');
  assert.equal(people.find(p=>p.id===recipient).stickerCount,1);
  assert.ok(!JSON.stringify(people).includes('함께해서 고마워'));
  env.DB.close();env.DB=connect(file);
  await enter(otherDevice,'보미',200);
  assert.equal((await otherDevice('me')).portrait.id,b);
  await otherDevice('logout','POST');
  await enter(otherDevice,'bob',200);
  assert.equal((await otherDevice('me')).portrait.id,b);
  await bob('account','PATCH',{name:'아리'},409);
  await bob('account','PATCH',{name:'새 보미 ✿'});
  await enter(otherDevice,'새 보미 ✿',200);
  assert.equal((await otherDevice('me')).portrait.data.name,'새 보미 ✿');
  // Simultaneous first entry creates one account; later entry must use its password.
  const race=await Promise.all([browser(),browser()].map(client=>client('enter','POST',{nickname:'동시 가입',password},[200,201,409])));
  // A second request can observe the committed account (200) or lose the unique insert (409).
  assert.equal(race.length,2);
  assert.equal((await env.DB.prepare("SELECT count(*) AS n FROM accounts WHERE login='동시 가입'").first()).n,1);
  await admin('admin-login','POST',{code:env.ADMIN_CODE});
  const backup=await admin('admin/backup','POST',{});
  assert.ok(!JSON.stringify(backup).includes('보관 기록'));
  await admin('admin/settings','POST',{release:'2000-01-06T00:00'});
  assert.equal((await eve('entry/'+a)).data.message,'공개일 전 비밀 졸업 메시지');
  for(const id of retiredIds)await alice('entry/'+id,'GET',undefined,410);
  await bob('entry/'+a+'/react','POST',{emoji:'👏'});
  await bob('entry/'+a+'/react','POST',{emoji:'👏'});
  assert.equal((await eve('entry/'+a)).reactions[0].count,1);
  await bob('entry/'+a+'/report','POST',{reason:'신고 검증'});
  const report=(await admin('admin')).reports[0];
  assert.equal((await admin('admin/report-view','POST',{id:report.id})).data.message,'공개일 전 비밀 졸업 메시지');
  await admin('admin/restore','POST',backup);
  await bob('people','GET',undefined,401);
  await enter(bob,'새 보미 ✿',200);
  assert.equal((await bob('people')).length,4);
  assert.equal((await bob('feelings')).length,1);
  for(const id of retiredIds)assert.ok(await env.DB.prepare('SELECT id FROM entries WHERE id=?').bind(id).first());
  await enter(browser(),'코드 없이 참여');
  assert.equal((await bob('people')).length,5);
  for(const path of ['/games.js','/game-rules.js','/fourcut.js']){
    assert.equal((await worker.fetch(new Request(origin+path),env)).status,404);
  }
});
