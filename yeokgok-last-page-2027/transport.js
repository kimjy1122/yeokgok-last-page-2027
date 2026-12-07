export function createApiClient({backendUrl,storage,storageKey='yearbook-session',fetchImpl=globalThis.fetch}){
  let base='',authToken='';
  try{
    const url=new URL(backendUrl);
    const local=['localhost','127.0.0.1','[::1]'].includes(url.hostname);
    if(url.username||url.password||url.search||url.hash||(url.protocol!=='https:'&&!(local&&url.protocol==='http:')))throw 0;
    base=url.href.replace(/\/$/,'');
  }catch{}
  try{authToken=storage?.getItem(storageKey)??'';}catch{}
  if(!/^[a-f0-9]{48}$/.test(authToken))authToken='';
  function remember(value){
    authToken=/^[a-f0-9]{48}$/.test(value??'')?value:'';
    try{if(authToken)storage?.setItem(storageKey,authToken);else storage?.removeItem(storageKey);}catch{}
  }
  async function request(path,method='GET',data){
    if(!base)throw Object.assign(new Error('서버 연결이 아직 설정되지 않았어요. 배포 안내의 서버 연결 단계를 완료해 주세요.'),{status:503,code:'UNCONFIGURED'});
    if(!/^[a-z0-9/-]+$/i.test(path)||path.includes('..'))throw new Error('올바르지 않은 요청입니다.');
    const headers={};if(data!==undefined)headers['Content-Type']='application/json';
    if(authToken)headers.Authorization='Bearer '+authToken;
    let response;
    try{response=await fetchImpl(base+'/api/'+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data),credentials:'omit',cache:'no-store',redirect:'error'});}
    catch{throw new Error('서버에 연결하지 못했어요. 서버 주소와 허용된 사이트 주소를 확인해 주세요.');}
    const out=await response.json().catch(()=>({error:'서버 응답을 읽을 수 없어요.'}));
    if(!response.ok){if(response.status===401)remember('');throw Object.assign(new Error(out.error||'요청을 처리하지 못했어요.'),{status:response.status});}
    if(typeof out.sessionToken==='string'){remember(out.sessionToken);delete out.sessionToken;}
    if(path==='logout')remember('');
    return out;
  }
  return {request,get configured(){return !!base},clear:()=>remember('')};
}
