import {randomBytes} from 'node:crypto';
const portIndex=process.argv.indexOf('--port');
if(portIndex>=0)process.env.PORT=process.argv[portIndex+1];
process.env.ALBUM_BIND='0.0.0.0';
process.env.ALBUM_DB='preview.sqlite';
process.env.JOIN_CODE='preview-album-test-2027';
process.env.ADMIN_CODE=randomBytes(32).toString('base64url');
process.env.APP_PEPPER='nonproduction-preview-'+randomBytes(24).toString('base64url');
await import('./local.mjs');
