import {preview} from 'vite';
import {mkdirSync} from 'node:fs';
import {createCloud} from '../cloud/server.mjs';

process.umask(0o077);
mkdirSync('.local', {recursive:true});
const host='127.0.0.1', origin='http://127.0.0.1:4173';
const api=createCloud('.local/accounts.sqlite',origin);
api.listen(0,host,async()=>{
  try {
    await preview({configFile:false,root:process.cwd(),base:'/',build:{outDir:'dist/site'},
      preview:{port:4173,strictPort:true,cors:false,host,proxy:{'/paper8/api/': 'http://'+host+':'+api.address().port}}});
    console.log(origin);
  } catch(error) {
    api.close();
    throw error;
  }
});
