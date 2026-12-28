import base from './vite.config.js';
import {fileURLToPath} from 'node:url';

// Only this separate build swaps the renderer. Keep production output and PWA intact.
export default {
 ...base,
 define:{...base.define,'import.meta.env.PAPER_GAME':true},
 resolve:{alias:[{find:/^\.\/world\.js$/,replacement:fileURLToPath(new URL('./papercraft-lab/game-world.js',import.meta.url))}]},
 build:{...base.build,outDir:'papercraft-lab/review/integration/game'},
 preview:{host:'127.0.0.1',port:43928,strictPort:true}
};
