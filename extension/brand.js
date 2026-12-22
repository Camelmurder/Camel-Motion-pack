// Original artwork for the Camel Motion Pack panel.
const skyline=`<svg viewBox="0 0 430 90" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<defs>
 <linearGradient id="sky" x1="0" y1="0" x2="1" y2=".6"><stop stop-color="#410817" stop-opacity="0"/><stop offset=".66" stop-color="#ce152f"/><stop offset="1" stop-color="#ff3649"/></linearGradient>
 <linearGradient id="dune" x1=".1" y1="1" x2=".86" y2="0"><stop stop-color="#4f0519"/><stop offset="1" stop-color="#ac1026"/></linearGradient>
 <linearGradient id="sun" x2="0" y2="1"><stop stop-color="#ffe7d8"/><stop offset="1" stop-color="#ff7580"/></linearGradient>
 <linearGradient id="haze"><stop stop-color="white" stop-opacity="0"/><stop offset=".46" stop-color="white"/></linearGradient>
 <mask id="fade"><rect width="430" height="90" fill="url(#haze)"/></mask>
</defs>
<g mask="url(#fade)">
<path fill="url(#sky)" d="M0 0H430V90H0Z"/>
<circle cx="294" cy="52" r="43" fill="url(#sun)"/>
<g fill="none" stroke="#ff9a98" stroke-width=".75" opacity=".62">
<path d="M120 51L179 44 199 48 237 39 264 42M341 45l23-6 9 2 25-9 32 8"/>
<path d="M177 12h22m-51 4h36m154 6h30m-13 4h25"/>
</g>
<path fill="#ee3445" d="M0 79L105 54Q148 36 189 50T243 56L307 53Q345 52 386 42T430 41V90H0Z"/>
<path fill="#af0a29" d="M0 82L100 45Q137 43 179 57T256 66L320 58Q365 41 430 55V90H0Z"/>
<path fill="url(#dune)" d="M0 65Q102 48 192 69Q245 78 285 66Q379 41 430 62V90H0Z"/>
<path stroke="#ff6973" stroke-width=".9" fill="none" d="M162 65Q229 82 287 65Q385 42 430 62"/>
<path fill="#2a0514" d="M0 81Q98 64 166 81C215 92 252 63 304 67Q365 77 430 50V90H0Z"/>
<g transform="translate(252 11) scale(.86)" fill="#290714">
 <path d="M15 36C11 39 12 45 10 48L6 52C12 52 14 48 14 44L17 40Q19 44 17 48L13 56 15 63 16 69 23 69 21 67 19 66 17 57 24 51 29 43Q36 46 46 43L51 50 51 57 56 68H62L60 65 59 65 55 56 56 48 56 40C66 43 71 36 72 28L73 16 75 10 80 10Q85 12 86 8L84 5 78 3 75 0 73 3 70 3 69 1 69 5C63 9 64 20 61 25Q59 31 53 28L48 24Q43 13 39 14C33 14 31 22 29 23Q28 24 25 21C22 17 19 20 17 27L14 30Q12 32 15 36Z"/>
 <path d="M22 39L26 50 31 57 36 66H42L40 64 38 64 33 54 29 46 30 41Z M47 40L46 52 41 60 39 67H46L44 65 46 60 51 54 53 42Z"/>
 <path d="M16 31C6 32 11 46 3 46Q9 50 12 42L15 35Z"/>
</g>
<path fill="#64061e" d="M314 90Q375 77 430 61V90Z"/>
<path fill="none" stroke="#bc1931" d="M337 90Q389 78 430 65M380 90L430 73"/>
<path d="M220 23q4-2 7 1 1-4 6-4M231 16q3-1 5 1 2-3 5-3M203 30q3-2 6 0 1-3 5-3" fill="none" stroke="#4d061a" stroke-width="1.3" stroke-linecap="round"/>
</g></svg>`;
const outline={
 back:"M20 12H4m7-7-7 7 7 7",prev:"M14 6l-6 6 6 6",next:"M10 6l6 6-6 6",search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6",
 star:"M12 2l3 6.5 7 .9-5.1 5 1.2 7L12 18l-6.1 3.4 1.2-7-5.1-5 7-.9z",close:"M6 6l12 12M18 6 6 18",
 sun:"M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
 moon:"M21 14A10 10 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z",reset:"M4 10a8 8 0 1 1 1 7M4 4v6h6",
 replay:"M7 4l12 8-12 8Z",apply:"M4 12h16m-6-6 6 6-6 6",bin:"M5 7h14M9 7V4h6v3m-8 0 1 13h8l1-13"
};
function icon(key,d=16){return '<svg aria-hidden="true" viewBox="0 0 24 24" width="'+d+'" height="'+d+'" fill="'+(key==="replay"?"currentColor":"none")+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+outline[key]+'"/></svg>'}
const artwork={
 text:'<path d="M2 27h37" opacity=".45"/><text x="1" y="25" font-size="25" font-weight="900" stroke="none" fill="currentColor">A</text><text x="20" y="19" font-size="19" font-weight="bold" stroke="none" fill="#ff8292">a</text><path d="M35 4v15m-3-12 3-3 3 3"/>',
 typing:'<rect x="1" y="6" width="37" height="21" rx="3" opacity=".65"/><path d="M8 12h11m-5.5 0v10m-3 0h6m8.5-11v12" stroke="#ffd3d6" stroke-width="2.3"/>',
 explode:'<path d="M4 17l4-10 5 10M6 14h5M26 5l7 3-3 7-7-3Z M23 20l3 8h-6z" stroke-width="2.4"/><path d="M16 10l1 3m0 6-4 6m14-8 9 3m-17-12V4" stroke="#ff9eab"/>',
 counter:'<text x="0" y="23" font-size="21" font-weight="800" stroke="none" fill="currentColor">09</text><path d="M32 6v19M28 10l4-4 4 4M2 27h21" stroke="#ff9eab"/>',
 sequence:'<g fill="currentColor" stroke="none"><rect x="2" y="5" width="22" height="5" rx="1"/><rect x="8" y="14" width="22" height="5" rx="1" opacity=".73"/><rect x="15" y="23" width="22" height="5" rx="1" opacity=".46"/></g>',
 bounce:'<path d="M1 25Q9-14 18 25Q24 3 30 25Q34 14 38 25" stroke-width="2.1"/><circle cx="9" cy="5.5" r="3.4" fill="#ffbac1" stroke="none"/>',
 carousel:'<path d="M9 9 2 7v18l7-2M31 9l7-2v18l-7-2"/><rect x="12" y="4" width="16" height="24" rx="3" fill="currentColor" opacity=".85"/><path d="M16 23h8" stroke="#ffe4e3"/>',
 wipe:'<path d="M2 27 15 5h9L11 27z" fill="currentColor"/><path d="M18 27 31 5m-6 22 13-22" stroke="#ffb5bf" stroke-width="2.1"/>',
 reveal:Array.from({length:8},(_,i)=>'<path d="M'+(4+4.5*i)+' 5v22" opacity="'+(1-.11*i)+'" stroke-width="3"/>').join(""),
 pixel:Array.from({length:24},(_,i)=>'<rect x="'+(3+i%6*6)+'" y="'+(5+Math.floor(i/6)*6)+'" width="5" height="5" fill="currentColor" stroke="none" opacity="'+[1,1,.9,.8,0,.18,1,.9,.7,0,.6,0,1,.95,.83,.6,.34,.25,1,.97,.71,.42,0,0][i]+'"/>').join(""),
 cursor:'<path d="M7 4l8 23 4-8 9-3z" fill="currentColor"/><path d="M10 4l13-2M25 6l5-3m0 8h7" stroke="#ffadbd"/>',
 hover:'<rect x="2" y="4" width="29" height="17" rx="4" stroke-width="2"/><path d="M19 12l6 17 3-7 8-2z" stroke="#ffd1d6" fill="currentColor"/>',
 glass:'<rect x="4" y="3" width="20" height="19" rx="4" fill="currentColor" stroke="none"/><rect x="13" y="10" width="21" height="19" rx="4" fill="#ff8993" fill-opacity=".48" stroke="#ffb9c2"/>',
 gradient:'<defs><linearGradient id="fillG"><stop stop-color="#ffc9c6"/><stop offset=".48" stop-color="#ff3851"/><stop offset="1" stop-color="#65031f"/></linearGradient></defs><circle cx="20" cy="16" r="13" fill="url(#fillG)" stroke="none"/>'
};
function glyph(id){return '<svg class="art" aria-hidden="true" viewBox="0 0 40 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+artwork[id]+'</svg>'}
