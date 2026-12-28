// Rounded, hand-drawn paths in a 100-unit tile. No display font download.
const glyphs=[
 'M25 19L24 83M26 20Q52 15 76 19L76 83M26 51L74 49M25 82L75 81',
 'M16 17L25 25M10 41L23 39L22 80L34 70M42 17L84 15M61 18L51 52M43 35L76 33L74 51M37 53L89 51M45 66L45 86M46 66L82 64L82 85L46 86',
 'M25 14L10 39L27 37M35 28L12 62L34 56M12 81L34 72M80 13Q63 21 46 22L46 85L60 77M46 48L87 43M65 21Q65 65 82 82Q88 89 90 70',
 'M9 85Q16 65 15 16L52 15L52 85L43 84M24 32L43 31M33 25L33 46M23 46L44 45M24 59L24 73L42 72L42 58L24 59M71 13L58 37M64 31L64 86M81 14L85 21M64 32L90 31M78 33L78 80M65 49L88 48M65 65L88 64M65 82L92 81',
 'M42 13L55 23M20 37Q50 35 80 35Q64 53 31 70M13 84L28 69Q49 84 87 81',
 'M20 13L27 23M10 32L42 30M23 33Q24 65 10 82M23 49L39 47L35 84L26 82M61 13L47 35M57 26L89 24M83 38L55 51L55 86L68 78M67 47Q73 70 89 83M88 51L75 60'
];
const tiles=[
 [92,11,69,-7,'#14956b','#097257'],[164,8,69,5,'#22a475','#08745a'],
 [5,86,80,-7,'#fa6c42','#c8402a'],[86,78,85,3,'#0bb6af','#088780'],
 [173,87,74,-5,'#f9a922','#dd711a'],[249,76,87,6,'#f35982','#c33965']
];
const logo= `<svg aria-hidden="true" viewBox="-5 -11 354 199">
 <g fill="#fff7bf"><path d="M54 11Q56 27 68 29Q56 31 54 47Q52 31 40 29Q52 27 54 11M277 34Q279 44 287 46Q279 48 277 58Q275 48 267 46Q275 44 277 34"/></g>
 <path d="M221 14Q227 -16 254 -7Q250 14 221 14" fill="#6bba42" stroke="#fff6d9" stroke-width="4"/>
 ${tiles.map(([x,y,w,a,c,d],i)=>`<g transform="translate(${x} ${y}) scale(${w/100}) rotate(${a} 50 50)">
 <rect width="100" height="102" y="4" rx="22" fill="${d}" stroke="#fff9e6" stroke-width="9"/>
 <rect width="100" height="99" rx="21" fill="${c}" stroke="#fff9e6" stroke-width="4"/>
 <path d="M12 20Q13 10 25 10H60" stroke="#fff" stroke-opacity=".38" stroke-width="4" stroke-linecap="round" fill="none"/>
 <path d="${glyphs[i]}" stroke="${d}" transform="translate(0 4)" stroke-width="${i===3?10:13}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
 <path d="${glyphs[i]}" stroke="${i<2?'#fff490':'#fffdf2'}" stroke-width="${[15,11,11,8,14,10][i]}" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`).join('')}
 </svg>`;
export function springCover(started,place,recovered){
 return `<div class="overlay spring"><div class="spring-menu">
 <h1 aria-label="日语纸雕之旅">${logo}</h1>
 ${recovered?'<div class="spring-place">已恢复本地备份，请在设置中导出</div>':started?`<div class="spring-place">✿　${place}</div>`:''}
 <button data-start><span>${started?'继续旅行':'开始旅行'}</span><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 8 7-8 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg></button>
 <div class="spring-tools"><button data-cloud="open">账号与云存档</button><button data-open="settings">游戏设置</button></div>
 </div><span role="status" data-cloud-status></span></div>`
}
