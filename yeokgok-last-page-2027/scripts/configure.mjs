import {createInterface} from 'node:readline/promises';
import {stdin,stdout} from 'node:process';
import {readFile,writeFile} from 'node:fs/promises';
const prompt=createInterface({input:stdin,output:stdout});
try{
 const username=(await prompt.question('GitHub 아이디: ')).trim();
 if(!/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(username))throw new Error('GitHub 아이디를 확인해 주세요.');
 const backend=new URL((await prompt.question('배포한 연결 서버 주소(https://...workers.dev): ')).trim());
 if(backend.protocol!=='https:'||backend.username||backend.password||backend.search||backend.hash||backend.pathname!=='/')throw new Error('https://로 시작하는 연결 서버의 기본 주소를 입력해 주세요.');
 const configFile=new URL('../config.js',import.meta.url);
 const source=await readFile(configFile,'utf8');
 await writeFile(configFile,source.replace(/^  apiBaseUrl:.*$/m,'  apiBaseUrl: '+JSON.stringify(backend.origin)+','));
 const workerFile=new URL('../server/wrangler.jsonc',import.meta.url);
 const worker=JSON.parse(await readFile(workerFile,'utf8'));
 worker.vars.ALLOWED_ORIGINS='https://'+username.toLowerCase()+'.github.io';
 await writeFile(workerFile,JSON.stringify(worker,null,2)+'\n');
 console.log('설정을 저장했습니다. 서버를 다시 배포하고 변경 파일을 GitHub에 올려 주세요.');
}finally{prompt.close();}
