// GitHub Pages용 API 연결 서버. 원본 사이트의 데이터베이스를 계속 사용합니다.
// 비밀번호나 세션은 로그로 출력하지 않습니다. 임의 URL을 중계하지 않습니다.
const UPSTREAM='https://yeokgok-last-page-2027.silkysloth39.chatgpt.site';
const AUTH_PATHS=new Set(['enter','signup','login','admin-login']);
const METHODS=['GET','POST','PATCH','DELETE'];
const ALLOWED_PATH=/^\/(?:status|enter|signup|login|join|admin-login|logout|account|people|feelings|album|me|portrait|group|inbox|letter|votes|board|award|entry\/[a-f0-9-]{36}(?:\/(?:react|report))?|admin(?:\/(?:settings|moderate|backup|restore|report-view))?|play\/[a-z0-9/-]+)$/;
const BASE_HEADERS={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','Vary':'Origin'};
const reply=(data,status=200,headers={})=>Response.json(data,{status,headers:{...BASE_HEADERS,...headers}});
export function createGateway(fetchUpstream=(request)=>fetch(request)){
  return {async fetch(request,env={}){
    const url=new URL(request.url),origin=request.headers.get('Origin');
    if(url.pathname==='/'&&request.method==='GET')return reply({service:'yeokgok-pages-gateway',upstream:UPSTREAM,configured:!!env.ALLOWED_ORIGINS});
    if(!url.pathname.startsWith('/api/')||url.search)return reply({error:'이 페이지를 찾을 수 없어요.'},404);
    const origins=String(env.ALLOWED_ORIGINS??'').split(',').map(x=>x.trim()).filter(Boolean);
    if(!origin||!origins.includes(origin))return reply({error:'허용된 사이트에서 다시 시도해 주세요.'},403);
    const cors={'Access-Control-Allow-Origin':origin};
    const path=url.pathname.slice(4);
    if(!ALLOWED_PATH.test(path))return reply({error:'이 페이지를 찾을 수 없어요.'},404,cors);
    if(request.method==='OPTIONS'){
      const requested=request.headers.get('Access-Control-Request-Method');
      const headers=(request.headers.get('Access-Control-Request-Headers')??'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
      if(!METHODS.includes(requested)||headers.some(x=>!['content-type','authorization'].includes(x)))return reply({error:'허용되지 않은 요청입니다.'},403,cors);
      return new Response(null,{status:204,headers:{...BASE_HEADERS,...cors,'Access-Control-Allow-Methods':METHODS.join(', '),'Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Max-Age':'600'}});
    }
    if(!METHODS.includes(request.method))return reply({error:'지원하지 않는 요청입니다.'},405,cors);
    const authorization=request.headers.get('Authorization');
    const session=authorization?.match(/^Bearer ([a-f0-9]{48})$/)?.[1];
    if(authorization&&!session)return reply({error:'다시 로그인해 주세요.'},401,cors);
    try{
      const headers=new Headers({'Origin':UPSTREAM,'Accept':'application/json'});
      if(session)headers.set('Cookie','album_session='+session);
      let body;
      if(request.body){
        if(!request.headers.get('Content-Type')?.startsWith('application/json'))return reply({error:'입력 형식을 확인해 주세요.'},400,cors);
        const max=path==='/admin/restore'?5000000:32000;
        const reader=request.body.getReader(),chunks=[];let size=0;
        while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();return reply({error:'입력이 너무 깁니다.'},413,cors);}chunks.push(value);}
        body=new Uint8Array(size);let position=0;for(const chunk of chunks){body.set(chunk,position);position+=chunk.byteLength;}
        headers.set('Content-Type','application/json');
      }
      const upstream=await fetchUpstream(new Request(UPSTREAM+'/api'+path,{method:request.method,headers,body,redirect:'manual'}));
      if(upstream.status>=300&&upstream.status<400)return reply({error:'원본 서버가 접근을 제한하고 있어요. 기존 사이트의 공개 설정을 확인해 주세요.'},502,cors);
      if(!upstream.headers.get('Content-Type')?.includes('application/json'))return reply({error:'원본 서버에서 올바른 응답을 받지 못했어요.'},502,cors);
      const out=await upstream.json();
      if(upstream.ok&&AUTH_PATHS.has(path.slice(1))){
        const cookie=upstream.headers.get('Set-Cookie')??'';
        const next=cookie.match(/(?:^|[,;]\s*)album_session=([a-f0-9]{48})(?:;|$)/)?.[1];
        if(!next)return reply({error:'로그인 세션을 받지 못했어요. 다시 시도해 주세요.'},502,cors);
        out.sessionToken=next;
      }
      // Set-Cookie is intentionally not forwarded: cross-site cookie blocking cannot break login.
      return reply(out,upstream.status,cors);
    }catch{return reply({error:'원본 서버 연결이 잠시 지연되고 있어요. 다시 시도해 주세요.'},502,cors);}
  }};
}
export default createGateway();
