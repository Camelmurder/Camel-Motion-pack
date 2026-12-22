"use strict";
function pointerSVG(style){
 const d=MD_POINTERS[style], pts=arr=>arr.map(v=>v.join(",")).join(" ");
 return '<svg width="50" height="50" viewBox="-3 -3 65 65" stroke="#17171a" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round"><polygon points="'+pts(d.outline)+'" fill="'+(style==="arrow"?"#151519":"white")+'"/>'+ (d.lines||[]).map(a=>'<polyline fill="none" points="'+pts(a)+'"/>').join("")+'</svg>';
}
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
function sampleText(el,style){
 const text=style==="lines"?"Camel\nPack":"Camel";
 const a={rise:"translateY(18px)",lines:"translateY(14px)",fall:"translateY(-16px)",stretch:"scaleY(.1)",left:"translateX(-22px)",right:"translateX(22px)",scale:"scale(0)",shrink:"scale(2)",spin:"rotate(-95deg)",flip:"scaleX(-1)",pop:"scale(.1)",swing:"rotate(40deg)",skew:"skewX(-44deg)"};
 const node=document.createElement("span");el.append(node);node.style.textAlign="center";
 const ghost={rise:[0,7],fall:[0,-7],left:[-10,0],right:[10,0],spin:[4,4],pop:[0,0],shrink:[0,0],scale:[0,0],swing:[-3,-3]};
 function still(){
   node.textContent="";
   const offset=ghost[style];
   if(offset){
     for(let j=2;j>=1;j--){
       const trail=document.createElement("span");trail.className="trail";trail.textContent=text;
       const r=style==="spin"?-17*j:style==="swing"?13*j:0;
       const k=style==="pop"?1+j*.09:style==="shrink"?1+j*.24:style==="scale"?1-j*.18:1;
       trail.style.transform="translate("+offset[0]*j+"px,"+offset[1]*j+"px) rotate("+r+"deg) scale("+k+")";
       trail.style.opacity=String(.26/j);node.append(trail);
     }
   }
   const word=document.createElement("span");node.append(word);
   if(style==="lines"){word.textContent=text;return}
   [...text].forEach((ch,i)=>{
     const letter=document.createElement("span");word.append(letter);
     letter.style.display="inline-block";letter.textContent=style==="scramble"?"C#m%l"[i]:ch;
     if(style==="rise"||style==="fall")letter.style.transform="translateY("+((i-2)*(style==="rise"?-2:2))+"px)";
     if(style==="fade"||style==="random")letter.style.opacity=String(style==="fade"?1-i*.19:[.38,1,.5,.95,.7][i]);
     if(style==="tracking")letter.style.padding="0 3px";
     if(style==="stretch")letter.style.transform="scaleY("+(1.6-.21*i)+")";
     if(style==="skew")letter.style.transform="skewX(-20deg)";
     if(style==="blur")letter.style.filter="blur("+i*.55+"px)";
     if(style==="flip"&&i===2)letter.style.transform="scaleX(-1)";
   });
 }
 still();
 if(reduceMotion)return;
 const run=()=>{
   node.textContent="";
   if(style==="tracking"||style==="lines"){
     node.textContent=text;
     node.animate([{letterSpacing:style==="tracking"?"9px":"0px",opacity:0,transform:a[style]||"none"},{letterSpacing:"0px",transform:"none",opacity:1}],{duration:590,easing:"ease-out"});return;
   }
   [...text].forEach((ch,i)=>{
     const l=document.createElement("span");node.append(l);l.textContent=ch;l.style.display="inline-block";
     if(style==="scramble"){
       l.textContent="#%@&?! "[i];setTimeout(()=>l.textContent=ch,240+60*i);
     }
     l.animate([{transform:a[style]||"none",opacity:0,filter:style==="blur"?"blur(7px)":"none"},{transform:"none",opacity:1,filter:"none"}],{duration:520,easing:style==="pop"?"cubic-bezier(.2,.9,.4,1.55)":"ease-out",fill:"backwards",delay:style==="random"?[110,10,250,30,150,60][i]:i*44});
   });
 };
 el.parentNode.onmouseenter=run;el.parentNode.onfocus=run;
 el.parentNode.onmouseleave=still;el.parentNode.onblur=still;
}
function createPreview(canvas,o){
 const g=canvas.getContext("2d"), pi=Math.PI;
 let start=performance.now(),id=0,mouse=null,dead=false,done=reduceMotion;
 const clamp=v=>Math.min(1,Math.max(v,0)), smooth=t=>t*t*(3-2*t);
 function pointer(style,x,y,size=30,fill="#fff",edge="#111116"){
   const data=MD_POINTERS[style];
   g.save();g.translate(x,y);g.scale(size/56,size/56);g.translate(-data.tip[0],-data.tip[1]);g.strokeStyle=edge;g.lineWidth=3.4;g.lineJoin=g.lineCap="round";
   [data.outline,...(data.lines||[])].forEach((p,i)=>{
     g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));
     if(!i){g.closePath();g.fillStyle=fill;g.fill()}g.stroke();
   });g.restore();
 }
 function rect(x,y,w,h,r,col){
   r=Math.max(0,Math.min(w/2,h/2,r));g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();g.fillStyle=col;g.fill()
 }
 function draw(ts){
   if(dead)return;
   const ratio=Math.min(2,devicePixelRatio),w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return;
   if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=w*ratio;canvas.height=h*ratio}
   const text=getComputedStyle(document.documentElement).getPropertyValue("--t").trim(),crimson=getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
   const dur=o.duration||1.8,extra=o.tool==="sequence"?o.staggerSec*3:0;
   let elapsed=done?dur+extra:Math.max(0,(ts-start)/1000),raw=clamp(elapsed/dur);
   const easeFn=t=>o.ease==="linear"?t:o.ease==="out"?1-(1-t)**3:o.ease==="in"?t**3:smooth(t);
   const p=easeFn(raw),v=o.mode==="out"?1-p:o.mode==="both"?1-Math.abs(2*p-1):p;
   g.setTransform(ratio,0,0,ratio,w*ratio/2,h*ratio/2);g.clearRect(-w/2,-h/2,w,h);
   g.textAlign="center";g.textBaseline="middle";g.fillStyle=text;g.font="700 "+Math.min(40,w/7.5)+"px Arial";
   if(o.tool==="typing"){
     const word="Camel Pack",l=Math.round((o.unit==="words"?2:word.length)*v);
     let s=o.unit==="words"?["","Camel ","Camel Pack"][l]:word.slice(0,l);
     if(o.caret!=="none"&&raw<1&&(!o.blink||elapsed*o.speed%1<.6))s+=o.caret;
     g.fillText(s,0,0,w*.88);
   }else if(o.tool==="counter"){
     const x=o.from+(o.to-o.from)*p, parts=Math.abs(x).toFixed(o.decimals).split(".");
     let n=parts[0].replace(/\B(?=(\d{3})+(?!\d))/g,o.separator==="none"?"":o.separator);
     if(parts[1])n+=(o.separator==="."?",":".")+parts[1];
     g.fillText(o.prefix+(x<0?"-":"")+n+o.suffix,0,0,w*.85);
   }else if(["text","explode"].includes(o.tool)){
     const word=o.style==="lines"?"Air lift":"Camel Pack",size=Math.min(40,w/6.2);
     g.font="700 "+size+"px Arial";
     const width=g.measureText(word).width;
     for(let i=0;i<word.length;i++){
       const ch=word[i],st=o.style;let index=o.unit==="words"||st==="lines"?(i<word.indexOf(" ")?0:1):o.unit==="lines"?0:i/(word.length-1);
       if(o.reverse)index=1-index;
       if(st==="random")index=(i*.43)%1;
       const stagger=(o.stagger||0)/100;
       let f=easeFn(clamp((raw-index*stagger)/(1-stagger)));
       if(o.bounce||st==="pop")f=1+2.70158*(f-1)**3+1.70158*(f-1)**2;
       let t=o.mode==="out"?f:1-f;
       const dx=g.measureText(word.slice(0,i)).width+g.measureText(ch).width/2-width/2;
       g.save();g.translate(dx,0);
       if(o.tool==="explode"){
         const a=(i+1)*2.399963,r=o.amount*t*.19;g.translate(Math.cos(a)*r,Math.sin(a)*r);
       }else{
         g.globalAlpha=clamp(1-t);
         const y=t*o.distance*.65;
         if(["rise","lines","fall","left","right"].includes(st))g.translate(st==="left"?-y:st==="right"?y:0,st==="fall"?-y:st==="rise"||st==="lines"?y:0);
         if(st==="lines")g.translate(i<3?size*1.1:-size*.85,i<3?-size*.55:size*.55);
         if(st==="tracking")g.translate((i-4)*y*.42,0);
         if(st==="spin"||st==="swing")g.rotate(t*(st==="spin"?-1.6:.6));
         if(st==="skew")g.transform(1,0,-.7*t,1,y,0);
         if(st==="flip")g.scale(1-2*t,1);
         if(st==="stretch")g.scale(1,1-t);
         if(["scale","pop","shrink"].includes(st)){const z=1+(st==="shrink"?.75:-1)*t;g.scale(z,z)}
         g.filter="blur("+Math.max(0,(o.blur||(st==="blur"?25:0))*t*.4)+"px)";
       }
       g.fillText(st==="scramble"&&t>.05?"%&+ABC1234"[(i+Math.floor(raw*20))%9]:ch,0,0);g.restore()
     }
   }else if(o.tool==="cursor"){
     rect(-55,-18,110,36,11,crimson);
     g.fillStyle="#ffffff";g.font="bold 15px Arial";g.fillText("Continue",0,0);
     pointer(o.style,18-(o.move?o.travel*.64*(1-p):0),7+(o.move?30*(1-p):0),o.size*.66*(1-(o.click?.25*Math.max(0,1-Math.abs(elapsed-dur-.12)*8):0)),o.color,o.stroke);
   }else if(o.tool==="hover"){
     const pos=mouse||[(p-.5)*w*.66,Math.cos(p*pi*2)*22],r=o.radius*.35;
     g.fillStyle="#fa355316";g.strokeStyle="#fa355380";g.setLineDash([3,3]);g.beginPath();g.arc(pos[0],pos[1],r,0,pi*2);g.fill();g.stroke();
     for(let i=0;i<8;i++){
       const x=(i%4-1.5)*Math.min(103,w*.215),y=(i<4?-1:1)*h*.195,k=smooth(clamp(1-Math.hypot(pos[0]-x,pos[1]-y)/r));
       const z=1+(o.scale?o.scaleBy*.01*k:0)+(o.depth?o.z*k/2000:0);
       g.save();g.translate(x,y-(o.move?o.shift*k*.3:0));g.scale(z,z);g.rotate(o.rotate?k*o.degrees*pi/180:0);rect(-14,-14,28,28,7,crimson);g.restore()
     }
     pointer("hand",pos[0],pos[1],22);
   }else if(o.tool==="sequence"){
     for(let i=0;i<4;i++){
       const j=["bottom","reverse"].includes(o.order)?3-i:i;
       const f=easeFn(clamp((elapsed-o.staggerSec*j)/dur)),t=o.mode==="in"?1-f:f;
       const d=o.move?t*o.amount*2*(o.bounce?Math.cos(f*pi*2):1):0,s=1-t*(1-o.startScale/100);
       g.save();g.globalAlpha=o.fade?1-t:1;g.translate(o.direction==="left"?d:o.direction==="right"?-d:0,(i-1.5)*h*.2+(o.direction==="up"?d:o.direction==="down"?-d:0));g.scale(s,o.threeD?s*Math.cos(t*.65):s);
       rect(-87,-9,174,18,6,"#8899bb27");rect(-83,-6,12,12,3,o.colorize?o.color:crimson);rect(-62,-2,50+(i*19)%45,4,2,text);g.restore()
     }
   }else if(o.tool==="bounce"){
     const b=o.amplitude*Math.exp(-o.decay*v)*Math.cos(o.frequency*dur*v*2*pi);
     g.save();if(o.property==="scale")g.scale(1-b/100,1-b/100);else if(o.property==="rotation")g.rotate(b*pi/180);else g.translate(o.property==="x"?b:0,o.property==="y"?b:0);
     rect(-30,-30,60,60,14,crimson);g.strokeStyle="#ffffff";g.lineWidth=4;g.beginPath();g.moveTo(-13,0);g.lineTo(-3,10);g.lineTo(14,-10);g.stroke();g.restore();
   }else if(o.tool==="carousel"){
     const count=o.layout==="sphere"?14:7,arr=[];
     for(let i=0;i<count;i++){
       const a=(i-3-p)*pi*2/count,b=o.layout==="sphere"?i*2.4+p*2:a;
       const z=Math.cos(b),r=o.size/100;
       let x=Math.sin(b)*Math.min(110,w*.32),y=0;
       if(o.layout==="sphere")y=Math.cos(i/count*pi)*h*.31;
       else if(o.layout==="arc"||o.layout==="strip"){x=(i-3-p)*o.spacing*.105;y=(o.layout==="arc"?15:0)+Math.sin(a/2)**2*(o.curve*.09-(o.layout==="arc"?45:0))}
       else y=z*h*.11;
       arr.push({i,x:x*r,y:y*r,z,s:r*(.6+.4*z*.5+o.sideScale/500)});
     }
     arr.sort((a,b)=>a.z-b.z).forEach(({i,x,y,z,s})=>{
       g.save();g.globalAlpha=clamp((1+z)/2+(1-z)*o.sideOpacity/200);g.translate(o.axis==="y"?y:x,o.axis==="y"?x:y);g.rotate(o.tilt*pi/180);g.scale(s*(o.facing==="screen"?1:Math.max(.1,Math.abs(z))),s);
       const grad=g.createLinearGradient(-15,-20,15,20);grad.addColorStop(0,swatches[i%6][0]);grad.addColorStop(1,swatches[i%6][1]);rect(-17,-23,34,46,6,grad);g.restore()
     });

   }else if(o.tool==="glass"){
     const drawObjects=()=>{
       rect(-86,-43,85,72,23,"#bd1437");rect(4,-23,81,76,36,"#fe7785");
       g.fillStyle="#fff";g.font="bold 21px Arial";g.fillText("Camel",0,0)
     };
     drawObjects();g.save();
     rect(-72,-32,144,64,17,"#ffffff00");g.clip();g.filter="blur("+o.blur*.18+"px)";drawObjects();g.restore();
     g.globalAlpha=o.opacity/100;rect(-72,-32,144,64,17,o.tint);g.globalAlpha=.65;g.lineWidth=o.border*.65;g.strokeStyle=o.tint;if(o.border)g.stroke();
   }else if(o.tool==="gradient"){
     const a=o.angle*pi/180,x=Math.cos(a)*80,y=Math.sin(a)*80;
     const grad=o.style==="radial"?g.createRadialGradient(0,0,0,0,0,91):g.createLinearGradient(-x,-y,x,y);
     grad.addColorStop(0,o.fromColor);grad.addColorStop(1,o.style==="center"?o.fromColor:o.toColor);
     if(o.style==="center")grad.addColorStop(.5,o.toColor);
     rect(-92,-h*.32,184,h*.64,16,grad);g.globalAlpha=o.blend/100;rect(-92,-h*.32,184,h*.64,16,text);
   }else{
     const bx=Math.min(w*.32,123),by=h*.3,hor=["right","left"].includes(o.direction),dir=["right","down"].includes(o.direction)?1:-1;
     const grad=g.createLinearGradient(-bx,-by,bx,by);
     grad.addColorStop(0,o.fromColor||"#57031e");grad.addColorStop(1,o.toColor||"#ff2949");
     rect(-bx,-by,2*bx,2*by,17,"#8189a21d");g.clip();
     if(o.tool==="pixel"){
       const s=Math.max(3,o.size/4);
       for(let x=-bx;x<bx;x+=s)for(let y=-by;y<by;y+=s){
         let t=.5+.5*dir*(hor?x/bx:y/by),r=Math.sin(x*76+y*23);
         t=clamp(t+r*o.randomness*.003);
         g.globalAlpha=raw===1?v:clamp((v-t)*100/(1+o.softness*.22)+.5);
         const band=o.colorize&&raw<1&&Math.abs(t-v)<o.band/200;
         if(band)g.globalAlpha=o.opacity/100;
         g.fillStyle=band?o.color:grad;g.fillRect(x,y,s+.5,s+.5);
       }
     }else{
       g.save();g.fillStyle=grad;g.fillRect(-bx,-by,2*bx,2*by);
       g.fillStyle="#fff";g.font="700 21px Arial";g.fillText("Camel",0,0);
       g.globalCompositeOperation="destination-in";
       const m=g.createLinearGradient(hor?-bx*dir:0,hor?0:-by*dir,hor?bx*dir:0,hor?0:by*dir),r=(o.softness||o.feather||0)/600;
       m.addColorStop(clamp(v-r),"#fff");m.addColorStop(clamp(v+r),"#fff0");g.fillStyle=v<=0?"#fff0":v>=1?"#fff":m;g.fillRect(-bx,-by,2*bx,2*by);g.restore();
     }
   }
   g.globalAlpha=1;
   if(!done&&elapsed<dur+extra+.5)id=requestAnimationFrame(draw);else done=true
 }
 function restart(){if(dead)return;cancelAnimationFrame(id);start=performance.now();done=false;id=requestAnimationFrame(draw)}
 const resize=()=>{cancelAnimationFrame(id);id=requestAnimationFrame(draw)};
 canvas.onpointermove=e=>{if(o.tool==="hover"){mouse=[e.offsetX-canvas.clientWidth/2,e.offsetY-canvas.clientHeight/2];resize()}};
 canvas.onpointerleave=()=>{mouse=null;resize()};
 window.addEventListener("resize",resize);resize();
 return {restart,stop(){dead=true;cancelAnimationFrame(id);window.removeEventListener("resize",resize)}};
}


