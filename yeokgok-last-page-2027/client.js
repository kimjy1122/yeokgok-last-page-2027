import config from './config.js';
import {createApiClient} from './transport.js';
import {drawAvatar,avatarDefault,options,palettes} from './avatar.js';

const app=document.querySelector('#app'),dialog=document.querySelector('#dialog'),dc=document.querySelector('#dialog-content');
const toastNode=document.querySelector('#toast'), mobile=matchMedia('(max-width:680px)');
const tabs=[['album','▤','졸업앨범','앨범'],['portrait','✎','졸업사진 넣기','내 사진'],['people','♙','참여자','친구들'],['me','◇','내 프로필','내 프로필']];
const emoji=['❤️','👏','🌟'];
const adminPath=/\/manage-site(?:\/(?:index\.html)?)?$/.test(location.pathname)||new URLSearchParams(location.search).get('admin')==='1';
const cats={character:'캐릭터',hair:'머리',bangs:'앞머리',face:'표정',makeup:'화장',wear:'의상',extra:'액세서리',pose:'포즈',bg:'배경'};
let status={}, offset=0, page='cover', nextPage='album', cycle=0, toastTimer, cards=[], spreadPage=0, query='', turn='', own=null, music, celebrated=false, albumTouch, lastLoad=0, refreshAlbum, refreshPeople, refreshFeelings;
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const fmt=(date,variant={})=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'long',day:'numeric',...variant}).format(date);
const lockedDate=()=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric'}).format(status.release);
const lockedLabel=()=>lockedDate()+' 공개 예정';
const storageScope=new URL('./',import.meta.url).pathname;
let storage;
try{storage=adminPath||!config.rememberLogin?window.sessionStorage:window.localStorage;}catch{}
const apiClient=createApiClient({backendUrl:config.apiBaseUrl,storage,storageKey:'yeokgok:'+storageScope+':'+(adminPath?'admin':'member')});
const api=apiClient.request;
qSchool();
function qSchool(){document.querySelector('#school-name').textContent=config.schoolName;document.title='우리의 마지막 페이지 · '+config.schoolName+' 졸업앨범';}

const q=(s,base=document)=>base.querySelector(s);
const qa=(s,base=document)=>[...base.querySelectorAll(s)];
const listen=(node,evt,fn)=>node?.addEventListener(evt,fn);
const modal=html=>{dc.innerHTML=html;if(!dialog.open)dialog.showModal();};
const toast=message=>{
  clearTimeout(toastTimer);
  if(dialog.open){
    toastNode.textContent='';
    let feedback=q('.dialog-feedback',dc);
    if(!feedback){feedback=document.createElement('p');feedback.className='dialog-feedback';feedback.setAttribute('role','alert');dc.prepend(feedback);}
    feedback.textContent=message;feedback.scrollIntoView({block:'nearest'});
  }else{toastNode.textContent=message;toastTimer=setTimeout(()=>toastNode.textContent='',5000);}
};
const action=fn=>async ev=>{try{await fn(ev)}catch(err){toast(err.message||'다시 시도해 주세요.')}};
const submit=(form,fn)=>listen(form,'submit',action(async ev=>{ev.preventDefault();const btn=ev.submitter;if(btn)btn.disabled=true;try{await fn(new FormData(form))}finally{if(btn)btn.disabled=false}}));
const field=(label,control)=>'<label class="field"><span>'+label+'</span>'+control+'</label>';
const opt=(value,name)=>'<option value="'+esc(value)+'">'+esc(name)+'</option>';
const title=(text,sub='',right='')=>'<div class="section-head"><div><h1>'+text+'</h1>'+ (sub?'<p class="muted">'+sub+'</p>':'')+'</div>'+right+'</div>';
const primary=(label,attr='')=>'<button type="button" '+attr+'>'+label+'</button>';
const secondary=(label,attr='')=>'<button type="button" class="secondary" '+attr+'>'+label+'</button>';
const lock=(heading,desc,frame=false)=>'<div class="locked '+(frame?'empty-frame':'')+'"><span class="lock-icon" aria-hidden="true">🔒</span><h2>'+heading+'</h2><p>'+desc+'</p></div>';
const confirmed=(label,onYes)=>{
  modal('<h2>'+esc(label)+'</h2>'+primary('확인','id="confirm-action"'));
  listen(q('#confirm-action'),'click',action(async ev=>{ev.target.disabled=true;try{await onYes()}finally{ev.target.disabled=false}}));
};
const saveCanvas=(canvas,name)=>canvas.toBlob(blob=>{
  if(!blob){toast('이미지를 만들 수 없어요.');return;}
  const url=URL.createObjectURL(blob);
  const a=Object.assign(document.createElement('a'),{href:url,download:name});
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
},'image/png');
function confetti(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const el=document.createElement('div');el.className='confetti';el.setAttribute('aria-hidden','true');
  el.innerHTML=Array.from({length:28},(_,i)=>'<i style="left:'+(i*47%98)+'%;--delay:'+(i%8)*.08+'s;--drift:'+(i%2?-65:55)+'px;--bit:'+['#ad7d49','#c8848a','#678a77','#7583a2'][i%4]+'">'+['✦','✿','·'][i%3]+'</i>').join('');
  document.body.append(el);setTimeout(()=>el.remove(),3250);
}
function toggleMusic(btn){
  if(music){clearInterval(music.timer);music.ctx.close();music=null;btn.textContent='음악 켜기';return;}
  const AudioCtx=window.AudioContext??window.webkitAudioContext;
  if(!AudioCtx){toast('이 브라우저에서는 음악을 재생할 수 없어요.');return;}
  const ctx=new AudioCtx();ctx.resume();
  const melody=[261.63,329.63,392,440,392,329.63,293.66,349.23,392,523.25,440,392,329.63,293.66,261.63];
  let i=0;
  const play=()=>{
    const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime;
    osc.type='sine';osc.frequency.value=melody[i++%melody.length];
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.09,t+.07);gain.gain.exponentialRampToValueAtTime(.0001,t+.95);
    osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+1);
  };
  play();music={ctx,timer:setInterval(play,560)};btn.textContent='음악 끄기';
}
async function check(){
  const mark=Date.now(), wasOpened=status.opened;
  status=await api('status');offset=status.now-(mark+Date.now())/2;
  q('#mast-note').textContent=lockedDate()+', 우리의 마지막 페이지';
  if(wasOpened===false&&status.opened){if(dialog.open)dialog.close();await navigate(page,true);}
}
function countdown(){
  const el=q('.countdown');if(!el)return;
  let s=Math.max(0,Math.ceil((status.release-Date.now()-offset)/1000));
  for(const [i,unit] of [86400,3600,60,1].entries()){
    el.children[i].firstElementChild.textContent=String(Math.floor(s/unit)).padStart(2,'0');s%=unit;
  }
}
function cover(){
  const closed='<div class="book-stage"><div class="book"><div class="book-border"></div><span class="corner a">✧</span><span class="corner b">✧</span><span class="corner c">✧</span><span class="corner d">✧</span><div class="book-content"><span class="book-mark" aria-hidden="true">❦</span><p class="book-school">'+esc(config.schoolName)+'</p><h1>졸업앨범</h1><span class="year">2026 — 2027</span><hr class="book-rule"><p class="book-title">우리의 마지막 페이지</p></div></div></div>';
  app.innerHTML='<section class="cover-screen">'+(status.opened?'<div class="celebration"><h2>졸업을 축하해!</h2><p>함께 웃고 울었던 우리의 모든 순간이 오래도록 기억되기를.</p><p>우리의 마지막 페이지이자, 새로운 이야기의 시작.</p></div>':'')+closed+
    '<div class="actions cover-actions">'+primary('졸업사진 넣기','data-open="portrait"')+secondary(status.opened?'우리의 추억 열어보기':'졸업앨범 펼쳐보기','data-open="album"')+'</div>'+
    (status.opened?'<div class="actions cover-actions" style="margin-top:.65rem">'+secondary(music?'음악 끄기':'음악 켜기','id="music"')+secondary('연출 건너뛰기','id="skip"')+'</div>':
      '<p class="cover-date">'+fmt(status.release)+' '+new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(status.release)+' · 한국 시간</p><div class="countdown" aria-label="공개까지 남은 시간">'+['일','시간','분','초'].map(x=>'<span><b>00</b><small>'+x+'</small></span>').join('')+'</div>')+'</section>';
  countdown();
  qa('[data-open]',app).forEach(b=>listen(b,'click',()=>enter(b.dataset.open)));
  if(status.opened&&!celebrated){celebrated=true;confetti();}
  listen(q('#music'),'click',ev=>toggleMusic(ev.currentTarget));
  listen(q('#skip'),'click',()=>{q('.confetti')?.remove();enter('album');});
}
function enter(target){
  nextPage=target;
  if(!status.joined){joinDialog();return;}
  q('.book')?.classList.add('opening');
  setTimeout(()=>navigate(target),matchMedia('(prefers-reduced-motion:reduce)').matches?0:380);
}
function joinDialog(){
  modal('<h2>졸업앨범 들어가기</h2><p class="muted">처음 쓰는 닉네임이면 계정이 만들어져요. 다음에도 같은 닉네임과 비밀번호로 들어오세요.</p><form id="join" class="auth-form">'+
    field('닉네임','<input name="nickname" maxlength="24" autocomplete="username" autocapitalize="none" spellcheck="false" required>')+
    field('비밀번호','<input name="password" type="password" minlength="8" maxlength="96" autocomplete="current-password" required><small>8자 이상 · 개인 비밀번호를 기억해 주세요.</small>')+
    '<button>들어가기</button></form>');
  q('input[name="nickname"]',dc)?.focus();
  submit(q('#join'),async data=>{
    await api('enter','POST',Object.fromEntries(data));
    await check();dialog.close();enter(nextPage);
  });
}
async function navigate(target,silent=false){
  if(['award','board','games','letter','group','photoyeokgok','fourcut'].includes(target))target='album';
  const stamp=++cycle;
  page=target;refreshAlbum=null;refreshPeople=null;refreshFeelings=null;
  if(!silent)app.focus({preventScroll:true});
  if(target==='cover'){cover();return;}
  if(target==='admin'){await admin(stamp);return;}
  if(!status.joined){nextPage=target;page='cover';cover();joinDialog();return;}
  app.innerHTML='<div class="workspace"><nav class="tabs" aria-label="앨범 책갈피">'+tabs.map(([key,icon,name,short])=>'<button data-page="'+key+'" '+(key===target?'aria-current="page"':'')+'><span class="symbol" aria-hidden="true">'+icon+'</span><span class="desktop-label">'+name+'</span><span class="mobile-label">'+short+'</span></button>').join('')+'</nav><section class="sheet">'+(status.notice?'<p class="notice">'+esc(status.notice)+'</p>':'')+'<div id="view"><p class="loading">앨범을 가져오는 중이에요.</p></div></section></div>';
  qa('[data-page]',app).forEach(b=>listen(b,'click',()=>{if(b.dataset.page!==page)navigate(b.dataset.page)}));
  if(!silent){if(mobile.matches)window.scrollTo({top:0,behavior:'instant'});else q('[aria-current="page"]',app)?.scrollIntoView({block:'nearest',inline:'nearest'});}
  const view=q('#view');
  try{
    if(target==='album'){cards=await api('album');if(stamp===cycle)album(view);}
    if(target==='portrait'){own=(await api('me')).portrait;if(stamp===cycle)portrait(view);}
    if(target==='people'){const people=await api('people');if(stamp===cycle)roster(view,people);}
    if(target==='me'){const [profile,feelings]=await Promise.all([api('me'),api('feelings')]);own=profile.portrait;if(stamp===cycle)manage(view,feelings);}
  }catch(err){if(stamp===cycle)view.innerHTML='<p>'+esc(err.message)+'</p>';}
}
function album(view){
  view.innerHTML=title('졸업앨범','<span id="participant-count"></span>', '<input id="find" aria-label="별명으로 친구 검색" placeholder="별명으로 친구 검색">')+
    '<div id="pages"></div><div class="actions pager">'+secondary('이전 페이지','id="prev"')+'<span id="page-count"></span>'+secondary('다음 페이지','id="next"')+secondary('내 졸업사진','id="my-card"')+'</div>';
  q('#find').value=query;
  const draw=()=>{
    if(!view.isConnected)return;
    const visible=cards.filter(c=>c.name.toLocaleLowerCase('ko').includes(query.toLocaleLowerCase('ko')));
    const per=6, columns=mobile.matches?1:2, totalPages=Math.max(1,Math.ceil(visible.length/per));
    spreadPage=Math.min(Math.floor((totalPages-1)/columns)*columns,Math.floor(spreadPage/columns)*columns);
    const part=visible.slice(spreadPage*per,(spreadPage+columns)*per);
    q('#participant-count').textContent='참여 '+cards.length+'명';
    q('#page-count').textContent=(spreadPage+1)+(columns===2&&totalPages>spreadPage+1?'–'+(spreadPage+2):'')+' / '+totalPages;
    q('#prev').disabled=spreadPage===0;q('#next').disabled=spreadPage+columns>=totalPages;
    const cells=part.map((c,i)=>'<button class="photo" data-index="'+i+'" data-card="'+esc(c.id)+'"><canvas width="180" height="240" aria-hidden="true"></canvas><strong>'+esc(c.name)+'</strong><small>'+(status.opened?'메시지 보기':'🔒 '+lockedLabel())+'</small></button>');
    q('#pages').innerHTML='<div class="spread '+esc(turn)+'">'+Array.from({length:columns},(_,i)=>'<div class="album-page"><div class="photo-grid">'+cells.slice(i*per,(i+1)*per).join('')+'</div>'+(!i&&!part.length?'<p class="empty">'+(query?'해당 별명의 친구를 찾지 못했어요.':'첫 졸업사진을 남겨 주세요.')+'</p>':'')+'<div class="page-no">'+(spreadPage+i+1<=totalPages?spreadPage+i+1:'❦')+'</div></div>').join('')+'</div>';
    qa('.photo',view).forEach(b=>{const c=part[Number(b.dataset.index)];drawAvatar(q('canvas',b),c.avatar,{portrait:true});listen(b,'click',()=>openPortrait(c.id));});
    turn='';
  };
  const advance=d=>{const el=q(d<0?'#prev':'#next');if(el.disabled)return;spreadPage+=d*(mobile.matches?1:2);turn=d<0?'turn back':'turn';draw();};
  listen(q('#prev'),'click',()=>advance(-1));listen(q('#next'),'click',()=>advance(1));
  listen(q('#find'),'input',ev=>{query=ev.target.value.trim();spreadPage=0;draw();});
  listen(q('#pages'),'touchstart',ev=>{albumTouch={x:ev.changedTouches[0].screenX,y:ev.changedTouches[0].screenY}},{passive:true});
  listen(q('#pages'),'touchend',ev=>{if(!albumTouch)return;const point=ev.changedTouches[0],dx=point.screenX-albumTouch.x,dy=point.screenY-albumTouch.y;albumTouch=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)advance(dx>0?-1:1)});
  listen(q('#my-card'),'click',action(async()=>{
    const {portrait}=await api('me');if(!portrait){navigate('portrait');return;}
    query='';q('#find').value='';const i=cards.findIndex(c=>c.id===portrait.id);
    if(i<0){toast('현재 앨범에 표시되는 내 사진이 없어요.');return;}
    spreadPage=Math.floor(i/6);draw();q('[data-card="'+portrait.id+'"]')?.focus();openPortrait(portrait.id);
  }));
  refreshAlbum=async()=>{const current=await api('album');if(page!=='album'||!view.isConnected)return;if(JSON.stringify(cards)!==JSON.stringify(current)){cards=current;draw();}};
  draw();
}
async function openPortrait(id){
  if(!status.opened){const card=cards.find(x=>x.id===id);modal(lock(esc(card?.name??'졸업 메시지'),lockedLabel()));return;}
  try{
    const one=await api('entry/'+id);
    modal('<h2>'+esc(one.data.name||'익명의 친구')+'</h2>'+paper(one.data,'portrait')+'<div class="actions">'+emoji.map(e=>{
      const r=one.reactions.find(x=>x.emoji===e);return secondary(e+' '+(r?.count??0),'data-react="'+e+'" aria-pressed="'+Boolean(r?.mine)+'"');
    }).join('')+secondary('신고','id="report"')+'</div>');
    qa('[data-react]',dc).forEach(b=>listen(b,'click',action(async()=>{await api('entry/'+id+'/react','POST',{emoji:b.dataset.react,remove:b.getAttribute('aria-pressed')==='true'});await openPortrait(id);})));
    listen(q('#report'),'click',()=>report(id));
  }catch(err){toast(err.message);}
}
function report(id){
  modal('<h2>신고하기</h2><form id="report-form">'+field('신고 이유','<textarea name="reason" maxlength="240" required></textarea>')+'<button>신고 보내기</button></form>');
  submit(q('#report-form'),async d=>{await api('entry/'+id+'/report','POST',{reason:d.get('reason')});dialog.close();toast('신고를 접수했어요.');});
}
const colorInput=(label,name,val)=>'<label>'+label+'<input type="color" name="'+name+'" value="'+esc(val)+'"></label>';
const stylesDefault={ink:'#23334e',paper:'#fff6e5',envelope:'#ddc8b2',font:'plain',frame:'double',stickers:[]};
function paper(d,kind){
  return '<div class="paper-message '+esc(d.font??'plain')+(kind==='award'?' award':'')+'" style="color:'+esc(d.ink)+';background:'+esc(d.paper)+';border-style:'+esc(d.frame)+'">'+
    (kind==='award'?'<p>역곡고등학교 졸업시상식</p><h2>'+esc(d.title||'상장 제목')+'</h2><p>'+esc(d.reason)+'</p>':'')+
    '<p>'+esc(d.message||'작성한 내용이 여기에 표시됩니다.')+'</p>'+
    (d.stickers?.length?'<div aria-label="스티커">'+d.stickers.map(esc).join('　')+'</div>':'')+
    (d.sender?'<div>보낸 친구 · '+esc(d.sender)+'</div>':'')+'</div>';
}
function messageFields(kind,data={}){
  const d={...stylesDefault,...data};
  return field(kind==='portrait'?'졸업 메시지':kind==='award'?'축하 메시지':'편지 내용','<textarea name="message" maxlength="1000" required placeholder="'+(kind==='portrait'?'함께했던 친구들에게 마지막으로 전하고 싶은 이야기를 남겨주세요.':'마음을 전하고 싶은 이야기를 적어 주세요.')+'">'+esc(d.message)+'</textarea><small class="length">0 / 1,000자</small>')+
    '<div class="colors">'+colorInput('글씨 색','ink',d.ink)+colorInput(kind==='award'?'상장 색':'편지지 색','paper',d.paper)+(kind==='letter'?colorInput('봉투 색','envelope',d.envelope):'')+'</div>'+
    '<div class="inline">'+field('글씨체','<select name="font">'+opt('plain','기본')+opt('serif','명조')+opt('hand','손글씨 느낌')+'</select>')+
    field(kind==='award'?'상장 테두리':'편지지 디자인','<select name="frame">'+opt('double','이중 테두리')+opt('solid','기본 테두리')+opt('dashed','점선 테두리')+'</select>')+'</div>'+
    '<div class="choice-row" aria-label="스티커">'+['♥','★','✿','☻','🏆','🎀','🌿'].map(x=>secondary(x,'data-sticker="'+x+'" aria-pressed="'+d.stickers.includes(x)+'"')).join('')+'</div>';
}
function initFields(form,data={},update=()=>{}){
  form.elements.font.value=data.font??'plain';form.elements.frame.value=data.frame??'double';
  const refresh=()=>{
    q('.length',form).textContent=Array.from(form.elements.message.value).length+' / 1,000자';
    update(readForm(form));
  };
  listen(form,'input',refresh);
  qa('[data-sticker]',form).forEach(btn=>listen(btn,'click',()=>{
    const state=btn.getAttribute('aria-pressed')==='true';
    if(!state&&qa('[data-sticker][aria-pressed="true"]',form).length>=6){toast('스티커는 6개까지 붙일 수 있어요.');return;}
    btn.setAttribute('aria-pressed',String(!state));btn.classList.toggle('selected',!state);refresh();
  }));
  qa('[data-sticker][aria-pressed="true"]',form).forEach(b=>b.classList.add('selected'));refresh();
}
function readForm(form){
  return {...Object.fromEntries(new FormData(form)),anon:form.elements.anon?.checked??false,stickers:qa('[data-sticker][aria-pressed="true"]',form).map(b=>b.dataset.sticker)};
}
function portrait(view){
  const d=own?.data??{}, draft={...avatarDefault,...d.avatar};let cat='character', history=[];
  view.innerHTML=title('나만의 졸업사진','캐릭터를 고르고 친구들에게 남길 한 페이지를 써 봐요.')+
    '<div class="editor"><div class="preview-card"><canvas id="portrait-preview" width="450" height="600" aria-label="졸업사진 미리보기"></canvas><div class="preview-meta"><strong>나의 졸업사진</strong><p class="muted">아래에서 골라 꾸며 봐요.</p>'+secondary('이미지 저장','id="save-avatar"')+'</div></div>'+
    '<div class="avatar-controls"><div id="cats" class="choice-row">'+Object.entries(cats).map(([k,v])=>secondary(v,'data-cat="'+k+'"')).join('')+'</div><div id="opts" class="options"></div>'+
    '<div id="avatar-colors" class="colors">'+colorInput('머리색','hairColor',draft.hairColor)+colorInput('피부색','skin',draft.skin)+colorInput('의상색','wearColor',draft.wearColor)+colorInput('배경색','bgColor',draft.bgColor)+'<label>볼터치 <input type="checkbox" name="blush" '+(draft.blush?'checked':'')+'></label></div>'+
    '<div class="actions editor-actions">'+secondary('랜덤','id="shuffle"')+secondary('되돌리기','id="undo"')+secondary('초기화','id="reset"')+'</div></div></div><hr class="separator"><h2>친구들에게 남길 메시지</h2><form id="portrait-form" class="wide-form">'+
    '<p class="inline muted">앨범 표시 이름 · '+esc(status.profile?.name??d.name)+ ' '+secondary('이름 수정','id="edit-portrait-name"')+'</p>'+
    '<p><label><input type="checkbox" name="anon" '+(d.anon?'checked':'')+'> 익명으로 작성</label></p>'+
    messageFields('portrait',d)+'<p class="muted">전화번호, 집 주소 등 개인 정보는 적지 말아 주세요.</p><button>미리보기 및 등록</button></form>';
  const preview=q('#portrait-preview');
  const inColors=()=>qa('input',q('#avatar-colors'));
  function draw(){
    drawAvatar(preview,draft,{portrait:true});
    qa('[data-cat]',view).forEach(b=>b.classList.toggle('selected',b.dataset.cat===cat));
    inColors().forEach(x=>{if(x.type==='checkbox')x.checked=draft[x.name];else x.value=draft[x.name];});
    q('#opts').innerHTML=options[cat].map((name,i)=>'<button type="button" class="secondary '+(draft[cat]===i?'selected':'')+'" data-option="'+i+'"><canvas width="60" height="80" aria-hidden="true"></canvas>'+name+'</button>').join('');
    qa('[data-option]',view).forEach(b=>{
      const i=Number(b.dataset.option), variant={...draft,[cat]:i};
      if(cat==='bg'&&i<8)variant.bgColor=palettes[i];
      drawAvatar(q('canvas',b),variant,{portrait:true});listen(b,'click',()=>change(variant));
    });
  }
  function change(next){history.push({...draft});Object.assign(draft,next);draw();}
  qa('[data-cat]',view).forEach(b=>listen(b,'click',()=>{cat=b.dataset.cat;draw();}));
  inColors().forEach(x=>listen(x,'change',()=>change({[x.name]:x.type==='checkbox'?x.checked:x.value})));
  inColors().filter(x=>x.type==='color').forEach(x=>listen(x,'input',()=>drawAvatar(preview,{...draft,[x.name]:x.value},{portrait:true})));
  listen(q('#undo'),'click',()=>{if(history.length){Object.assign(draft,history.pop());draw();}});
  listen(q('#reset'),'click',()=>change(avatarDefault));
  listen(q('#shuffle'),'click',()=>{const v=Object.fromEntries(Object.entries(options).map(([k,v])=>[k,Math.floor(Math.random()*v.length)]));change({...v,bgColor:palettes[v.bg%8]});});
  listen(q('#save-avatar'),'click',()=>saveCanvas(preview,'yeokgok-portrait.png'));
  const form=q('#portrait-form');initFields(form,d);
  listen(q('#edit-portrait-name'),'click',()=>nameEditor(()=>{
    const label=q('#edit-portrait-name').parentElement;
    label.firstChild.textContent='앨범 표시 이름 · '+status.profile.name+' ';
  }));
  submit(form,async()=>{
    const data={...readForm(form),avatar:{...draft}};
    modal('<h2>'+esc(data.anon?'익명의 친구':status.profile?.name)+'</h2><div class="preview-card"><canvas width="150" height="200"></canvas></div>'+paper(data,'portrait')+
      '<p class="muted">'+(status.opened?'저장하면 졸업 메시지가 표시돼요.':'졸업 메시지는 '+lockedDate()+'에 공개돼요.')+'</p>'+primary(own?'수정 저장':'게시','id="publish-portrait"'));
    drawAvatar(q('canvas',dc),draft,{portrait:true});
    listen(q('#publish-portrait'),'click',action(async ev=>{
      ev.target.disabled=true;
      try{
        await api('portrait','POST',data);await check();confetti();
        dialog.close();toast('우리의 추억 한 페이지가 완성되었어요!');await navigate('album');
      }finally{ev.target.disabled=false;}
    }));
  });
  draw();
}
function downloadText(content,name){
  const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
  const a=Object.assign(document.createElement('a'),{href:url,download:name});document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function nameEditor(onSave){
  modal('<h2>닉네임 수정</h2><form id="rename-profile">'+field('닉네임','<input name="name" maxlength="24" required value="'+esc(status.profile?.name)+'"><small>이 닉네임으로 로그인하고 친구들에게도 보여요.</small>')+'<button>저장</button></form>');
  submit(q('#rename-profile'),async d=>{
    await api('account','PATCH',{name:d.get('name')});await check();dialog.close();toast('이름을 저장했어요.');await onSave();
  });
}
function manage(view,feelings){
  view.innerHTML=title('내 프로필')+'<div class="profile-panel"><div class="preview-card"><canvas id="my-profile-preview" width="150" height="200"></canvas></div>'+
    '<div><h2>'+esc(status.profile?.name??'내 계정')+'</h2><p class="muted">내 닉네임으로 로그인해요.</p>'+
    '<div class="actions">'+secondary('이름 수정','id="edit-name"')+primary(own?'졸업사진 수정':'졸업사진 넣기','id="edit-me"')+'</div></div></div>'+
    '<hr class="separator"><div class="actions">'+
    (own?secondary('졸업사진 삭제','id="delete-me"'):'')+secondary('로그아웃','id="logout"')+'</div><hr class="separator"><section><h2>받은 마음 <span id="feeling-total"></span></h2><p class="muted">내게 도착한 스티커와 메시지를 바로 열어봐요.</p><div id="my-feelings" class="feeling-grid"></div></section>';
  function renderFeelings(){
    q('#feeling-total',view).textContent='· '+feelings.length+'개';
    q('#my-feelings',view).innerHTML=feelings.length?feelings.map((f,i)=>'<button class="received-feeling" type="button" data-feeling="'+i+'">'+feelingSticker(f.kind)+'<small>'+esc(f.sender)+'에게서</small></button>').join(''):'<p class="muted">친구가 마음을 보내면 여기에 쌓여요.</p>';
    qa('[data-feeling]',view).forEach(btn=>listen(btn,'click',()=>{
      const f=feelings[Number(btn.dataset.feeling)];
      modal(feelingSticker(f.kind)+'<h2>'+esc(f.sender)+'에게서 온 마음</h2><p class="feeling-message">'+esc(f.message)+'</p><small class="muted">'+fmt(f.created,{hour:'2-digit',minute:'2-digit'})+'</small>');
    }));
  }
  renderFeelings();
  refreshFeelings=async()=>{if(dialog.open)return;const next=await api('feelings');if(view.isConnected&&JSON.stringify(next)!==JSON.stringify(feelings)){feelings=next;renderFeelings();}};
  drawAvatar(q('#my-profile-preview'),own?.data?.avatar??avatarDefault,{portrait:true});
  listen(q('#edit-name'),'click',()=>nameEditor(()=>navigate('me')));
  listen(q('#edit-me'),'click',()=>navigate('portrait'));
  listen(q('#delete-me'),'click',()=>confirmed('졸업사진과 메시지를 삭제할까요?',async()=>{
    await api('entry/'+own.id,'DELETE');dialog.close();toast('졸업사진을 삭제했어요.');await navigate('me');
  }));
  listen(q('#logout'),'click',action(async()=>{await api('logout','POST');await check();await navigate('cover');}));
}
const feelingKinds={
  sorry:{label:'미안함',word:'미안해',icon:'ʕ •ᴥ• ʔ',detail:'다시, 천천히',color:'lavender'},
  thanks:{label:'고마움',word:'고마웠어',icon:'✿',detail:'네 덕분이야',color:'peach'},
  miss:{label:'그리움',word:'보고 싶어',icon:'☁',detail:'함께한 순간',color:'blue'},
  love:{label:'고백',word:'좋아해',icon:'♡',detail:'전하고 싶은 마음',color:'rose'}
};
function feelingSticker(kind){
  const item=feelingKinds[kind];
  return '<span class="feeling-sticker '+item.color+'"><span class="feeling-art" aria-hidden="true">'+item.icon+'</span><strong>'+item.word+'</strong><small>'+item.detail+'</small></span>';
}
function sendFeeling(person,onSent){
  modal('<h2>'+esc(person.name)+'에게 마음 보내기</h2><form id="send-feeling"><div class="feeling-picker">'+Object.entries(feelingKinds).map(([kind,item])=>'<label><input type="radio" name="kind" value="'+kind+'" '+(kind==='sorry'?'checked':'')+'>'+feelingSticker(kind)+'</label>').join('')+'</div>'+
    field('함께 전할 한마디','<textarea name="message" maxlength="100" required placeholder="짧게라도 마음을 전해 보세요."></textarea><small>100자까지 · 친구는 바로 열어볼 수 있어요.</small>')+
    '<p class="muted">보낸 사람과 내용은 받는 친구에게만 보여요. 다른 친구에게는 총개수만 표시돼요.</p><button>마음 보내기</button></form>');
  submit(q('#send-feeling'),async fields=>{
    await api('feelings','POST',{recipient:person.id,kind:fields.get('kind'),message:fields.get('message')});
    dialog.close();toast('친구에게 마음을 보냈어요.');await onSent();
  });
}
function roster(view,people){
  view.innerHTML=title('참여자','<span id="roster-count"></span>', '<input id="roster-find" aria-label="이름 검색" placeholder="이름 검색">')+'<div id="roster" class="roster"></div>';
  const paint=()=>{
    if(!view.isConnected)return;
    const term=q('#roster-find',view).value.trim().toLowerCase();
    const visible=people.filter(p=>p.name.toLowerCase().includes(term));
    q('#roster-count',view).textContent='참여 '+people.length+'명';
    q('#roster',view).innerHTML=visible.length?visible.map((p,i)=>'<article class="person-card sticker-person" data-person="'+i+'"><canvas width="54" height="72" aria-hidden="true"></canvas><div><strong>'+esc(p.name)+(p.id===status.person?' <small>나</small>':'')+'</strong><small class="sticker-count">받은 마음 '+(p.stickerCount??0)+'개</small>'+
      (p.id===status.person?secondary('받은 마음 보기','data-own-feelings'):secondary('마음 보내기','data-send-feeling="'+i+'"'))+'</div></article>').join(''):'<p class="muted">일치하는 이름이 없어요.</p>';
    qa('[data-person]',view).forEach(node=>drawAvatar(q('canvas',node),visible[Number(node.dataset.person)].avatar??avatarDefault,{portrait:true}));
    qa('[data-send-feeling]',view).forEach(btn=>listen(btn,'click',()=>sendFeeling(visible[Number(btn.dataset.sendFeeling)],async()=>{people=await api('people');paint();})));
    listen(q('[data-own-feelings]',view),'click',()=>navigate('me'));
  };
  listen(q('#roster-find',view),'input',paint);paint();
  refreshPeople=async()=>{const next=await api('people');if(view.isConnected&&JSON.stringify(next)!==JSON.stringify(people)){people=next;paint();}};
}
async function admin(stamp){
  app.innerHTML='<div class="workspace"><section class="sheet" id="admin-view">'+title('앨범 관리자')+'</section></div>';
  const view=q('#admin-view');
  if(!status.admin){
    view.insertAdjacentHTML('beforeend','<form id="admin-login" class="wide-form">'+field('관리자 코드','<input type="password" name="code" autocomplete="off" required maxlength="120">')+'<button>관리자 인증</button></form>');
    submit(q('#admin-login'),async d=>{await api('admin-login','POST',{code:d.get('code')});await check();await navigate('admin');});return;
  }
  try{
    const a=await api('admin');if(stamp!==cycle)return;
    const counts=Object.fromEntries(['portrait','letter','award','board'].map(k=>[k,a.entries.filter(x=>x.kind===k).length]));
    const names={portrait:'졸업사진',letter:'비밀편지',award:'상장',board:'칠판'};
    view.insertAdjacentHTML('beforeend','<p>참여 '+a.people+'명 · 졸업사진 '+counts.portrait+'장 · 비밀편지 '+counts.letter+'통 · 상장 '+counts.award+'장 · 칠판 '+counts.board+'건</p>'+
      '<h2>앨범 설정</h2><form id="admin-cfg" class="wide-form">'+field('공지사항','<textarea name="notice" maxlength="500">'+esc(a.notice)+'</textarea>')+
      field('새 참여코드','<input type="password" name="code" maxlength="120" autocomplete="new-password" placeholder="숫자 4자리 또는 12자 이상"><small>처음 참여하는 사람에게 필요한 코드입니다.</small>')+
      field('공개일 변경 · 한국 시간','<input type="datetime-local" name="release"><small>현재 공개일 · '+fmt(a.release,{hour:'2-digit',minute:'2-digit'})+'</small>')+
      '<button>설정 저장</button></form><hr class="separator"><h2>신고 목록</h2><div id="reports"></div><hr class="separator"><h2>작성물 관리</h2>'+
      '<p class="muted">본문은 신고가 접수된 항목만 열람할 수 있습니다. 열람과 관리 작업은 기록됩니다.</p><div id="moderation"></div>'+
      '<hr class="separator"><h2>백업 및 복구</h2><div class="actions">'+secondary('암호화 백업 저장','id="admin-backup"')+'</div>'+
      '<form class="wide-form" id="db-restore">'+field('복구할 백업 파일','<input type="file" name="file" accept=".json,application/json" required>')+'<button>백업으로 복구</button></form>'+
      '<hr class="separator">'+secondary('관리자 로그아웃','id="admin-logout"'));
    submit(q('#admin-cfg'),async d=>{
      const data=Object.fromEntries(d);
      const save=async()=>{await api('admin/settings','POST',data);if(dialog.open)dialog.close();await check();await navigate('admin');toast('앨범 설정을 저장했어요.');};
      if(data.release||data.code)confirmed('공개일 또는 참여코드 변경을 적용할까요?',save);else await save();
    });
    q('#reports').innerHTML=a.reports.map(r=>'<div class="record"><span>'+esc(r.reason)+'</span>'+secondary('신고된 내용 확인','data-report-id="'+r.id+'"')+'</div>').join('')||'<p class="muted">접수된 신고가 없습니다.</p>';
    qa('[data-report-id]',view).forEach(b=>listen(b,'click',()=>confirmed('신고 처리를 위해 본문을 열까요?',async()=>{
      const x=await api('admin/report-view','POST',{id:b.dataset.reportId});
      modal('<h2>신고된 '+names[x.kind]+'</h2>'+(x.kind==='board'?'<p>'+esc(x.data.message||'분필 낙서')+'</p>':paper(x.data,x.kind)));
    })));
    const tasks=[['hide','숨기기'],['show','다시 표시'],['delete','삭제'],['block','작성자 차단']];
    q('#moderation').innerHTML=a.entries.map(e=>'<div class="record"><span>'+names[e.kind]+' · '+esc(e.name??e.id.slice(0,8))+(e.hidden?' · 숨김':'')+'</span>'+
      tasks.filter(([act])=>act!==(e.hidden?'hide':'show')).map(([act,label])=>secondary(label,'data-admin-act="'+act+'" data-admin-id="'+(act==='block'?e.author:e.id)+'"')).join('')+'</div>').join('')||'<p class="muted">등록된 작성물이 없습니다.</p>';
    qa('[data-admin-act]',view).forEach(b=>listen(b,'click',()=>confirmed(b.textContent+' 작업을 진행할까요?',async()=>{await api('admin/moderate','POST',{id:b.dataset.adminId,action:b.dataset.adminAct});dialog.close();await navigate('admin');})));
    listen(q('#admin-backup'),'click',action(async()=>{const out=await api('admin/backup','POST');downloadText(JSON.stringify(out.backup),'yeokgok-encrypted-backup.json');}));
    submit(q('#db-restore'),async fields=>{
      const file=fields.get('file');
      if(file.size>5000000){toast('백업 파일이 너무 큽니다.');return;}
      let backup;try{backup=JSON.parse(await file.text());}catch{toast('올바른 백업 파일을 선택해 주세요.');return;}
      confirmed('현재 데이터를 이 백업으로 교체할까요?',async()=>{await api('admin/restore','POST',{backup});dialog.close();await check();await navigate('admin');toast('백업을 복구했어요.');});
    });
    listen(q('#admin-logout'),'click',action(async()=>{await api('logout','POST');await check();await navigate('admin');}));
  }catch(err){view.insertAdjacentHTML('beforeend','<p>'+esc(err.message)+'</p>');}
}
listen(q('[data-home]'),'click',()=>navigate(adminPath?'admin':'cover'));
listen(mobile,'change',()=>{if(page==='album')navigate('album',true);});
setInterval(countdown,300);
function refresh(){
  if(Date.now()-lastLoad<3500||document.visibilityState==='hidden')return;
  lastLoad=Date.now();
  check().then(()=>{
    if(!status.joined&&page!=='cover'&&page!=='admin'){navigate('cover',true);return;}
    if(page==='album')return refreshAlbum?.();
    if(page==='people'&&!dialog.open)return refreshPeople?.();
    if(page==='me')return refreshFeelings?.();
  }).catch(()=>{});
}
setInterval(refresh,6000);
listen(document,'visibilitychange',refresh);
check().then(()=>navigate(adminPath?'admin':['#group','#fourcut','#photoyeokgok'].includes(location.hash)?'album':'cover')).catch(err=>{
  // The original cover remains available before the API gateway is configured.
  status={now:Date.now(),release:Date.parse(config.releaseAt),opened:false,joined:false,person:null,profile:null};
  cover();
  const note=document.createElement('div');note.className='connection-notice';
  const text=document.createElement('p');text.textContent=apiClient.configured?'서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.':'화면은 준비되었어요. 로그인과 메시지 저장을 사용하려면 서버 연결 설정을 완료해 주세요.';
  note.append(text);
  const retry=document.createElement('button');retry.type='button';retry.className='secondary';retry.textContent='다시 연결';retry.addEventListener('click',()=>location.reload());note.append(retry);
  const link=document.createElement('a');link.textContent='기존 사이트 이용하기';link.href=config.existingSiteUrl;link.rel='noopener noreferrer';note.append(link);
  app.prepend(note);
});
