const OPENING = Date.parse('2027-01-06T00:00:00+09:00');
const YEAR = 365*86400000;
const TYPES = {'/':'index.html','/style.css':'style.css','/client.js':'client.js','/avatar.js':'avatar.js','/manage-site':'index.html'};
const MIME = {'html':'text/html','css':'text/css','js':'text/javascript'};
const EMOJIS = ['❤️','👏','🌟'];
const COMMON = {'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'self'"};
const rules = {character:20,hair:21,bangs:5,face:21,makeup:10,wear:14,extra:20,pose:24,bg:18};
const clean = (s,n) => typeof s==='string' ? Array.from(s.trim()).slice(0,n).join('') : '';
const hex = (s,f) => typeof s==='string' && /^#[a-f0-9]{6}$/i.test(s) ? s : f;
const fail = (status,message) => {throw {status,message}};
const json = (value,status=200,headers={}) => Response.json(value,{status,headers:{...COMMON,...headers}});
const uid = () => crypto.randomUUID();
const token = () => Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('');
const encoder = new TextEncoder();
async function authHash(env,type,value){
  const key = await crypto.subtle.importKey('raw',encoder.encode(env.APP_PEPPER),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode(type+':'+value))),v=>v.toString(16).padStart(2,'0')).join('');
}
async function passwordHash(password,salt){
  const key=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
  const bytes=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encoder.encode(salt),iterations:100000},key,256);
  return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
}
const loginName = name => clean(name,25).normalize('NFKC').toLowerCase();
const validLogin = name => /^[a-z0-9가-힣_.-]{3,24}$/.test(name);
const validDisplay = name => name.length>0 && !/(?:01[016789][- .]?\d{3,4}[- .]?\d{4})/.test(name);
function equal(a,b){
  if(!a || !b || a.length!==b.length) return false;
  let diff=0;
  for(let i=0;i<a.length;i++) diff |= a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
const decode = row => ({...row,data:JSON.parse(row.data)});
const label = d => d.anon ? '익명의 친구' : d.name;
const card = row => {const {data}=decode(row);return {id:row.id,name:label(data),avatar:data.avatar}};
const style = b => ({
  ink:hex(b.ink,'#23334e'), paper:hex(b.paper,'#fff6e5'), envelope:hex(b.envelope,'#ddc8b2'),
  font:['plain','serif','hand'].includes(b.font)?b.font:'plain',
  stickers:Array.isArray(b.stickers)?b.stickers.filter(s=>['♥','★','✿','☻','🏆','🎀','🌿'].includes(s)).slice(0,6):[],
  frame:['double','solid','dashed'].includes(b.frame)?b.frame:'double'
});
function validate(kind,b){
  const message=clean(b.message,1000);
  const privateInfo=/(?:\b01[016789][- .]?\d{3,4}[- .]?\d{4}\b|[가-힣0-9]+(?:대로|로|길)\s+\d+(?:-\d+)?(?:\s+\d+동)?\s+\d+호)/;
  if(privateInfo.test(message)||privateInfo.test(clean(b.name,24))||privateInfo.test(clean(b.reason,250))||privateInfo.test(clean(b.title,40))) fail(400,'전화번호나 집 주소는 빼고 작성해 주세요.');
  if(kind==='portrait'){
    const a=b.avatar??{};
    const avatar=Object.fromEntries(Object.entries(rules).map(([k,n])=>[k,Number.isInteger(a[k])&&a[k]>=0&&a[k]<n?a[k]:0]));
    for(const [k,f] of Object.entries({hairColor:'#35282b',skin:'#f1c4a0',wearColor:'#253452',bgColor:'#ece0ce'})) avatar[k]=hex(a[k],f);
    avatar.blush=!!a.blush;
    const name=clean(b.name,24);
    if((!b.anon&&!name)||!message) fail(400,'별명 또는 익명과 메시지를 입력해 주세요.');
    return {name:b.anon?'':name,anon:!!b.anon,avatar,message,group:b.group!==false,...style(b)};
  }
  if(kind==='letter'||kind==='award'){
    const title=clean(b.title,40),reason=clean(b.reason,250);
    if(!message||(kind==='award'&&(!title||!reason))) fail(400,'필수 내용을 입력해 주세요.');
    return {anon:!!b.anon,message,title,reason,...style(b)};
  }
  if(kind==='board'){
    const type=b.type;
    if(!['stroke','text','note','sticker'].includes(type)) fail(400,'칠판 도구를 선택해 주세요.');
    const coordinate=(n,max)=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(n,max)):0;
    const points=type==='stroke'&&Array.isArray(b.points)?b.points.slice(0,800).map(p=>[coordinate(p?.[0],1200),coordinate(p?.[1],700)]):[];
    if(type==='stroke'&&!points.length||type!=='stroke'&&!message) fail(400,'칠판에 남길 내용을 입력해 주세요.');
    return {type,points,message:clean(message,180),anon:!!b.anon,color:hex(b.color,'#ffffff'),paper:hex(b.paper,'#f9dda0'),width:Math.max(2,Math.min(22,Number(b.width)||4)),x:coordinate(b.x,1200),y:coordinate(b.y,700)};
  }
  fail(400,'지원하지 않는 항목입니다.');
}

const backupColumns={
  people:['id','secret','created','blocked'],
  settings:['key','value'],
  accounts:['person','login','name','salt','password','created'],
  votes:['round','voter','candidate','created'],
  games:['id','code','kind','host','parent','state','revision','created','updated'],
  feelings:['id','sender','recipient','kind','message','created'],
  entries:['id','kind','author','recipient','data','created','modified','hidden'],
  reactions:['entry','person','emoji'],
  reports:['id','entry','person','reason','created']
};
async function vaultKey(env){
  const bytes=await crypto.subtle.digest('SHA-256',encoder.encode('yeokgok-backup:'+env.APP_PEPPER));
  return crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt']);
}
function toBase64(bytes){
  let raw='';
  for(let i=0;i<bytes.length;i+=8192) raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(raw);
}
const fromBase64=value=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));

async function api(req,env,path){
  if(!env.DB||!env.APP_PEPPER||!env.JOIN_CODE||!env.ADMIN_CODE) fail(503,'앨범 서버를 준비하고 있어요.');
  const now=Date.now(), method=req.method;
  const db=env.DB;
  const q=(sql,...args)=>db.prepare(sql).bind(...args);
  const row=(sql,...args)=>q(sql,...args).first();
  const list=async(sql,...args)=>(await q(sql,...args).all()).results;
  const run=(sql,...args)=>q(sql,...args).run();
  const cfg=Object.fromEntries((await list('SELECT key,value FROM settings')).map(x=>[x.key,x.value]));
  const release=Number(cfg.release??OPENING), opened=now>=release, epoch=cfg.epoch??'1';
  if(method!=='GET'&&req.headers.get('origin')!==new URL(req.url).origin) fail(403,'사이트 안에서 다시 시도해 주세요.');
  async function body(maxBytes=32000){
    if(!req.headers.get('content-type')?.startsWith('application/json')||!req.body) fail(400,'입력 형식이 올바르지 않습니다.');
    const reader=req.body.getReader();
    const decoder=new TextDecoder(); let source='', size=0;
    while(true){
      const {value,done}=await reader.read();
      if(done) break;
      size+=value.length;
      if(size>maxBytes){await reader.cancel();fail(413,'입력이 너무 깁니다.');}
      source+=decoder.decode(value,{stream:true});
    }
    try { const b=JSON.parse(source+decoder.decode()); if(!b||Array.isArray(b)||typeof b!=='object') throw 0; return b; }
    catch {fail(400,'입력 형식이 올바르지 않습니다.');}
  }
  const cookie=(req.headers.get('cookie')??'').match(/(?:^|;\s*)album_session=([a-f0-9]{48})(?:;|$)/)?.[1];
  const session=cookie?await row('SELECT s.person,s.admin,s.epoch FROM sessions s LEFT JOIN people p ON p.id=s.person WHERE s.token=? AND s.expiry>? AND COALESCE(p.blocked,0)=0',await authHash(env,'session',cookie),now):null;
  const legacy=session&&(session.epoch===epoch||!!session.admin)?session:null;
  const account=legacy?.person?await row('SELECT name,login FROM accounts WHERE person=?',legacy.person):null;
  const member=legacy&&(account||legacy.admin)?legacy:null;
  const person=member?.person??null;
  const address=req.headers.get('CF-Connecting-IP')??'local';
  async function throttle(name,max,span=600000,identity=address){
    const key=await authHash(env,'rate',name+':'+identity), bucket=Math.floor(now/span);
    const result=await row('INSERT INTO limits(key,bucket,count) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN limits.bucket=excluded.bucket THEN limits.count+1 ELSE 1 END,bucket=excluded.bucket RETURNING count',key,bucket);
    if(result.count>max) fail(429,'잠시 후 다시 시도해 주세요.');
  }
  async function sessionCookie(owner,admin=0,previous=[],memberEpoch=epoch){
    const secret=token();
    const queries=[...previous,q('INSERT INTO sessions(token,person,epoch,admin,expiry) VALUES(?,?,?,?,?)',await authHash(env,'session',secret),owner,memberEpoch,admin,now+(admin?8*3600000:YEAR))];
    if(cookie) queries.push(q('DELETE FROM sessions WHERE token=?',await authHash(env,'session',cookie)));
    await db.batch(queries);
    return {'Set-Cookie':'album_session='+secret+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+Math.floor((admin?8*3600000:YEAR)/1000)};
  }
  const status={now,release,opened,joined:!!member,person,profile:account,admin:!!member?.admin,notice:member?(cfg.notice??''):''};
  if(path==='/status'&&method==='GET') return json(status);
  if(path==='/admin-login'&&method==='POST'){
    await throttle('admin',8);
    const b=await body();
    if(!equal(await authHash(env,'admin',clean(b.code,120)),await authHash(env,'admin',env.ADMIN_CODE))) fail(403,'코드를 다시 확인해 주세요.');
    return json({ok:true},200,await sessionCookie(person,1));
  }
  if(path==='/enter'&&method==='POST'){
    await throttle('enter',100);
    const b=await body(), name=typeof b.nickname==='string'?b.nickname.trim().normalize('NFKC'):'', password=b.password;
    if(!validDisplay(name)||Array.from(name).length>24||/[\u0000-\u001f\u007f]/.test(name)||typeof password!=='string'||password.length<8||password.length>96) fail(400,'닉네임은 1~24자, 비밀번호는 8~96자로 입력해 주세요.');
    const login=loginName(name);
    await throttle('enter-name',20,600000,login+':'+address);
    const records=await list('SELECT a.person,a.password,a.salt,p.blocked FROM accounts a JOIN people p ON p.id=a.person WHERE a.login=? OR a.name=? COLLATE NOCASE LIMIT 20',login,name);
    if(records.length){
      let owner=null;
      for(const record of records){
        const hash=await passwordHash(password,record.salt);
        if(equal(hash,record.password)&&!record.blocked)owner=record.person;
      }
      if(!owner)fail(403,'이미 등록된 닉네임이에요. 기존 비밀번호를 확인하거나 다른 닉네임을 사용해 주세요.');
      return json({ok:true},200,await sessionCookie(owner));
    }
    await throttle('new-account',72);
    const owner=uid(),salt=token(),hash=await passwordHash(password,salt);
    const operations=[
      q('INSERT INTO people(id,secret,created) VALUES(?,?,?)',owner,await authHash(env,'personal',token()),now),
      q('INSERT INTO accounts(person,login,name,salt,password,created) VALUES(?,?,?,?,?,?)',owner,login,name,salt,hash,now)
    ];
    try{return json({ok:true},201,await sessionCookie(owner,0,operations));}
    catch(err){if(String(err.message).includes('UNIQUE'))fail(409,'닉네임이 방금 등록되었어요. 다시 로그인해 주세요.');throw err;}
  }
  if(path==='/signup'&&method==='POST'){
    await throttle('signup',72);
    const b=await body(), login=loginName(b.login), name=clean(b.name,24), password=b.password;
    const expected=cfg.join??await authHash(env,'join',env.JOIN_CODE);
    if(!equal(await authHash(env,'join',clean(b.code,120)),expected)) fail(403,'참여코드를 다시 확인해 주세요.');
    if(!validLogin(login)||!validDisplay(name)||typeof password!=='string'||password.length<8||password.length>96) fail(400,'아이디는 3~24자, 비밀번호는 8~96자로 입력하고 이름을 적어 주세요.');
    if(await row('SELECT person FROM accounts WHERE login=?',login)) fail(409,'이미 사용 중인 아이디예요.');
    let owner=legacy&&!account?legacy.person:null;
    if(b.recovery){
      const previous=await row('SELECT p.id FROM people p LEFT JOIN accounts a ON a.person=p.id WHERE p.secret=? AND p.blocked=0 AND a.person IS NULL',await authHash(env,'personal',clean(b.recovery,120)));
      if(!previous) fail(403,'예전에 받은 개인 관리코드를 다시 확인해 주세요.');
      owner=previous.id;
    }
    const operations=[];
    if(!owner){
      owner=uid();
      operations.push(q('INSERT INTO people(id,secret,created) VALUES(?,?,?)',owner,await authHash(env,'personal',token()),now));
    }
    const salt=token(), hash=await passwordHash(password,salt);
    operations.push(q('INSERT INTO accounts(person,login,name,salt,password,created) VALUES(?,?,?,?,?,?)',owner,login,name,salt,hash,now));
    operations.push(q("UPDATE entries SET data=json_set(data,'$.name',?) WHERE author=? AND kind='portrait' AND json_extract(data,'$.anon')=0",name,owner));
    try{return json({ok:true},201,await sessionCookie(owner,0,operations));}
    catch(err){if(String(err.message).includes('UNIQUE'))fail(409,'이미 사용 중인 계정이에요.');throw err;}
  }
  if(path==='/login'&&method==='POST'){
    await throttle('login',100);
    const b=await body(), login=loginName(b.login), password=b.password;
    if(!validLogin(login)||typeof password!=='string'||password.length<8||password.length>96) fail(403,'아이디와 비밀번호를 다시 확인해 주세요.');
    await throttle('login-id',15,600000,login+':'+address);
    const record=await row('SELECT a.person,a.password,a.salt FROM accounts a JOIN people p ON p.id=a.person WHERE a.login=? AND p.blocked=0',login);
    const hash=await passwordHash(password,record?.salt??'unavailable-account');
    if(!record||!equal(hash,record.password)) fail(403,'아이디와 비밀번호를 다시 확인해 주세요.');
    return json({ok:true},200,await sessionCookie(record.person));
  }
  if(path==='/join'&&method==='POST') fail(403,'닉네임과 비밀번호로 로그인해 주세요.');
  if(!member) fail(401,'닉네임과 비밀번호로 로그인해 주세요.');
  if(path==='/logout'&&method==='POST'){
    if(cookie) await run('DELETE FROM sessions WHERE token=?',await authHash(env,'session',cookie));
    return json({ok:true},200,{'Set-Cookie':'album_session=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Strict'});
  }
  if(path.startsWith('/play/')||['/votes','/board','/award','/group','/letter','/inbox'].includes(path))fail(410,'이 기능은 종료되었어요. 앨범에서 다른 메뉴를 선택해 주세요.');
  if(path==='/account'&&method==='PATCH'){
    if(!account) fail(403,'개인 계정이 필요합니다.');
    await throttle('profile',28,600000,person);
    const b=await body(), name=typeof b.name==='string'?b.name.trim().normalize('NFKC'):'';
    if(!validDisplay(name)||Array.from(name).length>24||/[\u0000-\u001f\u007f]/.test(name)) fail(400,'닉네임은 1~24자로 입력해 주세요.');
    const login=loginName(name);
    if(await row('SELECT person FROM accounts WHERE person<>? AND (login=? OR name=? COLLATE NOCASE)',person,login,name))fail(409,'이미 사용 중인 닉네임이에요.');
    try{await db.batch([
      q('UPDATE accounts SET name=?,login=? WHERE person=?',name,login,person),
      q("UPDATE entries SET data=json_set(data,'$.name',?),modified=? WHERE author=? AND kind='portrait' AND json_extract(data,'$.anon')=0",name,now,person)
    ]);}catch(err){if(String(err.message).includes('UNIQUE'))fail(409,'이미 사용 중인 닉네임이에요.');throw err;}
    return json({ok:true});
  }
  if(path==='/people'&&method==='GET'){
    const people=await list("SELECT a.person AS id,a.name,e.data,(SELECT COUNT(*) FROM feelings f WHERE f.recipient=a.person) AS stickerCount FROM accounts a JOIN people p ON p.id=a.person LEFT JOIN entries e ON a.person=e.author AND e.kind='portrait' AND e.hidden=0 WHERE p.blocked=0 ORDER BY a.created,a.person");
    return json(people.map(x=>({id:x.id,name:x.name,avatar:x.data?JSON.parse(x.data).avatar:null,stickerCount:x.stickerCount})));
  }
  if(path==='/feelings'&&method==='GET'){
    if(!account)fail(403,'개인 계정으로 로그인해 주세요.');
    return json(await list('SELECT f.id,f.kind,f.message,f.created,a.name AS sender FROM feelings f JOIN accounts a ON a.person=f.sender WHERE f.recipient=? ORDER BY f.created DESC,f.id DESC',person));
  }
  if(path==='/feelings'&&method==='POST'){
    if(!account)fail(403,'개인 계정으로 로그인해 주세요.');
    await throttle('feelings',16,600000,person);
    const b=await body(),message=typeof b.message==='string'?b.message.trim():'',recipient=clean(b.recipient,36);
    if(!['sorry','thanks','miss','love'].includes(b.kind)||!message||Array.from(message).length>100)fail(400,'스티커를 고르고 100자 이내의 메시지를 적어 주세요.');
    if(recipient===person||!await row('SELECT a.person FROM accounts a JOIN people p ON p.id=a.person WHERE a.person=? AND p.blocked=0',recipient))fail(400,'보낼 친구를 선택해 주세요.');
    const id=uid();
    await run('INSERT INTO feelings(id,sender,recipient,kind,message,created) VALUES(?,?,?,?,?,?)',id,person,recipient,b.kind,message,now);
    return json({ok:true},201);
  }
  if(path==='/album'&&method==='GET'){
    const portraits=await list("SELECT id,data FROM entries WHERE kind='portrait' AND hidden=0 ORDER BY created,id");
    return json(portraits.map(card));
  }
  if(path==='/me'&&method==='GET'){
    if(!person) return json({portrait:null});
    const mine=await row("SELECT id,data FROM entries WHERE author=? AND kind='portrait'",person);
    return json({portrait:mine?decode(mine):null});
  }
  if(path==='/portrait'&&method==='POST'){
    await throttle('portrait',14,600000,person??address);
    if(!account) fail(403,'개인 계정으로 로그인해 주세요.');
    const b=await body();
    const data=JSON.stringify(validate('portrait',{...b,name:account.name}));
    await run("INSERT INTO entries(id,kind,author,data,created,modified) VALUES(?,'portrait',?,?,?,?) ON CONFLICT(author) WHERE kind='portrait' DO UPDATE SET data=excluded.data,modified=excluded.modified",uid(),person,data,now,now);
    return json({ok:true});
  }
  const entryMatch=path.match(/^\/entry\/([a-f0-9-]{36})(?:\/(react|report))?$/);
  if(entryMatch){
    const [, id, action]=entryMatch;
    const e=await row('SELECT * FROM entries WHERE id=?',id);
    if(!e) fail(404,'항목을 찾을 수 없어요.');
    if(['board','award','letter'].includes(e.kind))fail(410,'이 기능은 종료되었어요.');
    const own=!!person&&e.author===person, recipient=!!person&&e.recipient===person;
    const view=!e.hidden&&(own||(opened&&(e.kind==='portrait'||e.kind==='board'||recipient)));
    if(method==='GET'&&!action){
      if(!view) fail(e.kind==='portrait'&&!e.hidden?423:404,'아직 열 수 없는 항목입니다.');
      const data=decode(e).data;
      if(e.kind!=='portrait'){
        const sender=!data.anon&&await row("SELECT data FROM entries WHERE author=? AND kind='portrait' AND hidden=0",e.author);
        data.sender=sender?label(decode(sender).data):'익명의 친구';
      } else if(!own) {delete data.group; delete data.anon;}
      const reactions=e.kind==='portrait'&&opened?await list('SELECT emoji,count(*) AS count,max(CASE WHEN person=? THEN 1 ELSE 0 END) AS mine FROM reactions WHERE entry=? GROUP BY emoji',person,id):[];
      return json({id:e.id,kind:e.kind,data,reactions});
    }
    if(!person) fail(403,'졸업사진을 먼저 등록해 주세요.');
    if(method==='POST'&&action){
      if(!view||(e.kind==='portrait'&&!opened)||(!opened&&!own)) fail(404,'항목을 찾을 수 없어요.');
      await throttle(action,36,600000,person);
      const b=await body();
      if(action==='react'){
        if(e.kind!=='portrait'||!opened||!EMOJIS.includes(b.emoji)) fail(400,'반응을 선택해 주세요.');
        if(b.remove) await run('DELETE FROM reactions WHERE entry=? AND person=? AND emoji=?',id,person,b.emoji);
        else await run('INSERT OR IGNORE INTO reactions(entry,person,emoji) VALUES(?,?,?)',id,person,b.emoji);
      } else {
        const reason=clean(b.reason,240);
        if(!reason) fail(400,'신고 이유를 입력해 주세요.');
        await run('INSERT OR IGNORE INTO reports(id,entry,person,reason,created) VALUES(?,?,?,?,?)',uid(),id,person,reason,now);
      }
      return json({ok:true});
    }
    if(!action&&(method==='PATCH'||method==='DELETE')){
      if(!own) fail(404,'본인이 작성한 항목만 관리할 수 있어요.');
      if((e.kind==='letter'||e.kind==='award')&&opened) fail(423,'이미 공개된 편지와 상장은 수정하거나 삭제할 수 없어요.');
      if(e.kind==='board'&&!opened) fail(423,'칠판은 공개일에 열립니다.');
      await throttle('edit',90,600000,person);
      if(method==='DELETE') await run('DELETE FROM entries WHERE id=? AND author=?',id,person);
      else {const b=await body();if(e.kind==='portrait')b.name=account?.name??'';await run('UPDATE entries SET data=?,modified=? WHERE id=? AND author=?',JSON.stringify(validate(e.kind,b)),now,id,person);}
      return json({ok:true});
    }
  }
  if(path.startsWith('/admin')){
    if(!member.admin) fail(403,'관리자 인증이 필요합니다.');
    if(path==='/admin'&&method==='GET'){
      const entries=await list("SELECT id,kind,author,hidden,created,CASE WHEN kind='portrait' THEN CASE WHEN json_extract(data,'$.anon')=1 THEN '익명의 친구' ELSE json_extract(data,'$.name') END END AS name FROM entries ORDER BY created DESC");
      const reports=await list('SELECT id,entry,reason,created FROM reports ORDER BY created DESC');
      const count=await row('SELECT count(*) AS total FROM people');
      return json({entries,reports,people:count.total,notice:cfg.notice??'',release});
    }
    if(path==='/admin/settings'&&method==='POST'){
      const b=await body(), values=[['notice',clean(b.notice,500)]];
      if(b.code){
        if(!/^\d{4}$/.test(clean(b.code,120))&&clean(b.code,120).length<12) fail(400,'참여코드는 숫자 4자리 또는 12자 이상으로 설정해 주세요.');
        values.push(['join',await authHash(env,'join',clean(b.code,120))]);
      }
      if(b.release){
        if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(b.release)||!Number.isFinite(Date.parse(b.release+'+09:00'))) fail(400,'한국 시간으로 공개일을 입력해 주세요.');
        values.push(['release',String(Date.parse(b.release+'+09:00'))]);
      }
      await db.batch(values.map(([k,v])=>q('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',k,v)).concat(q('INSERT INTO audit VALUES(?,?,?,?)',uid(),'settings',null,now)));
      return json({ok:true});
    }
    if(path==='/admin/moderate'&&method==='POST'){
      const b=await body(), id=clean(b.id,36), action=b.action;
      const actions={hide:q('UPDATE entries SET hidden=1 WHERE id=?',id),show:q('UPDATE entries SET hidden=0 WHERE id=?',id),delete:q('DELETE FROM entries WHERE id=?',id),block:q('UPDATE people SET blocked=1 WHERE id=?',id)};
      if(!Object.hasOwn(actions,action)) fail(400,'관리 작업을 선택해 주세요.');
      const mutations=[actions[action]];
      if(action==='block') mutations.push(q('UPDATE entries SET hidden=1 WHERE author=?',id));
      await db.batch(mutations.concat(q('INSERT INTO audit VALUES(?,?,?,?)',uid(),action,id,now)));
      return json({ok:true});
    }
    if(path==='/admin/backup'&&method==='POST'){
      await throttle('backup',6,600000);
      const names=Object.keys(backupColumns);
      const result=await db.batch(names.map(name=>q('SELECT '+backupColumns[name].join(',')+' FROM '+name)));
      const snapshot=Object.fromEntries(names.map((name,i)=>[name,result[i].results]));
      const plain=encoder.encode(JSON.stringify({version:1,snapshot}));
      if(plain.length>3500000) fail(413,'백업이 너무 큽니다. 호스팅 대시보드에서 데이터베이스를 백업해 주세요.');
      const iv=crypto.getRandomValues(new Uint8Array(12)), key=await vaultKey(env);
      const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,plain);
      await run('INSERT INTO audit VALUES(?,?,?,?)',uid(),'backup',null,now);
      return json({backup:{format:'yeokgok/1',iv:toBase64(iv),cipher:toBase64(new Uint8Array(cipher))}});
    }
    if(path==='/admin/restore'&&method==='POST'){
      await throttle('db-restore',3,600000);
      const {backup}=await body(5000000);
      if(backup?.format!=='yeokgok/1') fail(400,'졸업앨범에서 받은 백업 파일을 선택해 주세요.');
      let restored;
      try{
        const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:fromBase64(backup.iv)},await vaultKey(env),fromBase64(backup.cipher));
        restored=JSON.parse(new TextDecoder().decode(data));
      }catch{fail(400,'현재 앨범의 백업 파일을 읽지 못했어요.');}
      const tables=Object.keys(backupColumns);
      if(restored.snapshot&&restored.version===1){restored.snapshot.accounts??=[];restored.snapshot.votes??=[];restored.snapshot.games??=[];restored.snapshot.feelings??=[];}
      if(restored.version!==1||!tables.every(name=>Array.isArray(restored.snapshot?.[name]))) fail(400,'지원하지 않는 백업입니다.');
      const queries=[
        q('DELETE FROM sessions WHERE admin=0'),
        q('UPDATE sessions SET person=NULL WHERE admin=1'),
        ...tables.slice().reverse().map(name=>q('DELETE FROM '+name))
      ];
      for(const name of tables){
        const columns=backupColumns[name], step=Math.floor(90/columns.length);
        const values=restored.snapshot[name];
        for(let i=0;i<values.length;i+=step){
          const chunk=values.slice(i,i+step), placeholders=chunk.map(()=> '('+columns.map(()=>'?').join(',')+')').join(',');
          queries.push(q('INSERT INTO '+name+'('+columns.join(',')+') VALUES '+placeholders,...chunk.flatMap(v=>columns.map(c=>v[c]??null))));
        }
      }
      queries.push(q('INSERT INTO audit VALUES(?,?,?,?)',uid(),'database-restore',null,now));
      await db.batch(queries);
      return json({ok:true});
    }
    if(path==='/admin/report-view'&&method==='POST'){
      const b=await body();
      const item=await row('SELECT e.kind,e.data,e.id FROM entries e JOIN reports r ON r.entry=e.id WHERE r.id=?',clean(b.id,36));
      if(!item) fail(404,'신고 항목이 없습니다.');
      await run('INSERT INTO audit VALUES(?,?,?,?)',uid(),'report-view',item.id,now);
      return json({kind:item.kind,data:decode(item).data});
    }
  }
  fail(404,'이 페이지를 찾을 수 없어요.');
}

export default {async fetch(req,env){
  const path=new URL(req.url).pathname;
  try{
    if(path.startsWith('/api/')) return await api(req,env,path.slice(4));
    if(path==='/robots.txt') return new Response('User-agent: *\nDisallow: /\n',{headers:{...COMMON,'Content-Type':'text/plain'}});
    const file=TYPES[path];
    if(Object.hasOwn(TYPES,path)&&req.method==='GET') return new Response(assets[file],{headers:{...COMMON,'Content-Type':MIME[file.split('.').pop()]+'; charset=utf-8'}});
    return new Response('페이지를 찾을 수 없어요.',{status:404,headers:COMMON});
  }catch(err){
    if(!err?.status) console.error('album request failed',String(err?.message??err).slice(0,180));
    return json({error:err?.status?err.message:'서버 요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.'},err?.status??500);
  }
}};
