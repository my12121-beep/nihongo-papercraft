import {webkit,chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
export function launch(type){
 return type==='webkit'?webkit.launch({headless:!process.env.WINDOW}):chromium.launch({headless:!process.env.WINDOW,executablePath:process.env.CHROME_PATH||undefined,args:process.env.METAL?['--use-gl=angle','--use-angle=metal']:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],timeout:30000});
}
