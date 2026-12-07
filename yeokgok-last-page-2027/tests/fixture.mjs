import {readFile} from 'node:fs/promises';
import {connect} from '../source-original/sqlite.mjs';
import {createGateway} from '../server/gateway.js';
import {createApiClient} from '../transport.js';
const source=await readFile(new URL('../source-original/worker.js',import.meta.url),'utf8');
const original=(await import('data:text/javascript;base64,'+Buffer.from('const assets={};\n'+source).toString('base64'))).default;
export const memoryStorage=()=>{const entries=new Map();return {getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value),removeItem:key=>entries.delete(key)};};
export function fixture(){
 const db=connect(':memory:');
 const env={DB:db,JOIN_CODE:'test-code-only',ADMIN_CODE:'test-admin-only-2027',APP_PEPPER:'isolated-test-pepper'};
 const origin='https://example.github.io',gatewayEnv={ALLOWED_ORIGINS:origin};
 const upstreamRequests=[];
 const gateway=createGateway(async request=>{upstreamRequests.push(request.clone());return original.fetch(request,env);});
 const fetcher=async(url,options={})=>{
   const headers=new Headers(options.headers);headers.set('Origin',origin);
   return gateway.fetch(new Request(url,{...options,headers}),gatewayEnv);
 };
 const client=(storage=memoryStorage())=>({storage,...createApiClient({backendUrl:'https://gateway.test',storage,fetchImpl:fetcher})});
 return {db,env,original,gateway,gatewayEnv,origin,fetcher,client,upstreamRequests};
}
