// Bina sprite ikon daripada @phosphor-icons/core. Guna: node tools/sprite.mjs <fail keluaran>
import fs from 'fs';
const P='node_modules/@phosphor-icons/core/assets/';const m={clock:'clock',compass:'compass',book:'book-open-text',beads:'hand-tap',grid:'squares-four',pin:'map-pin',gps:'crosshair',bell:'bell','bell-off':'bell-slash',x:'x',play:'play','pause':'pause',next:'skip-forward',prev:'skip-back',repeat:'repeat',mark:'bookmark-simple',share:'share-network',search:'magnifying-glass',cal:'calendar-dots',check:'check',list:'list-checks',coins:'coins',file:'file-pdf',gear:'gear-six',down:'download-simple',info:'info',left:'caret-left',right:'caret-right',plus:'plus',minus:'minus',reset:'arrow-counter-clockwise',sun:'sun',text:'text-aa',trash:'trash',phone:'device-mobile',hands:'hands-praying',table:'table'};
let o='<svg xmlns="http://www.w3.org/2000/svg">';for(const[k,v]of Object.entries(m)){const s=fs.readFileSync(P+'regular/'+v+'.svg','utf8');o+=`<symbol id="${k}" viewBox="0 0 256 256">${s.match(/<svg[^>]*>(.*)<\/svg>/s)[1]}</symbol>`}
o+=`<symbol id="mark-on" viewBox="0 0 256 256">${fs.readFileSync(P+'fill/bookmark-simple-fill.svg','utf8').match(/<svg[^>]*>(.*)<\/svg>/s)[1]}</symbol>`;
// Ikon dua ton untuk muka depan
const d={subuh:'cloud-moon',syuruk:'sun-horizon',zohor:'sun',asar:'cloud-sun',maghrib:'sun-horizon',isyak:'moon-stars',imsak:'bowl-food',dhuha:'sun-dim',malam:'star-and-crescent',kiblat:'compass-rose',quran:'book-open-text',tasbih:'hand-tap',doa:'hands-praying',kalendar:'calendar-star',rekod:'check-circle',zakat:'hand-coins',mushaf:'mosque',petik:'quotes'};
for(const[k,v]of Object.entries(d))o+=`<symbol id="d-${k}" viewBox="0 0 256 256">${fs.readFileSync(P+'duotone/'+v+'-duotone.svg','utf8').match(/<svg[^>]*>(.*)<\/svg>/s)[1]}</symbol>`;
for(const[k,v]of Object.entries({acak:'shuffle',pin:'push-pin',salin:'copy'}))o+=`<symbol id="i-${k}" viewBox="0 0 256 256">${fs.readFileSync(P+'regular/'+v+'.svg','utf8').match(/<svg[^>]*>(.*)<\/svg>/s)[1]}</symbol>`;
o+='</svg>';
fs.writeFileSync(process.argv[2],o);
