"use strict";
const $=s=>document.querySelector(s),main=$("#main"),head=$("#head"),foot=$("#foot");
const aeBridge=window.__adobe_cep__;
const rootPath=()=>decodeURI(aeBridge.getSystemPath("extension")).replace(/^file:\/\/\/(?=[a-z]:)/i,"").replace(/^file:\/\//,"");
function el(tag,parent,cls="",txt=""){
 const n=document.createElement(tag);n.className=cls;n.textContent=txt;parent.append(n);return n;
}
function button(parent,cls,s,fn,title){
 const b=el("button",parent,cls,s);b.onclick=fn;
 if(title){b.title=title;b.setAttribute("aria-label",title)}
 return b;
}
function ib(parent,key,fn,title){
 const b=button(parent,"ib","",fn,title);b.innerHTML=icon(key);return b;
}
window.addEventListener("error",e=>{
 const warn=el("div",main,"note","Camel Motion Pack · "+String(e.message||"Panel error").slice(0,190));main.prepend(warn)
},{once:true});
let tool="",style="",config=null,busy=false,dispose=()=>{},selection="Select layers in After Effects",until=0,driverHash="",previousScroll=0;
let query="",section="",onlyFav=false,lastPresetScroll=0;
function read(key){try{return localStorage.getItem("camel.v1."+key)}catch(e){return null}}
function save(key,val){try{localStorage.setItem("camel.v1."+key,val)}catch(e){}}
const favorites=new Set((read("stars")||"").split(",").filter(Boolean));
function theme(){
 const light=read("theme")==="light";document.documentElement.classList.toggle("light",light);
 const b=$("#theme");if(b){b.innerHTML=icon(light?"moon":"sun");b.title=light?"Dark mode":"Light mode";b.setAttribute("aria-label",b.title)}
}
function clear(){
 dispose();dispose=()=>{};head.innerHTML=main.innerHTML=foot.innerHTML="";head.className="";main.className="";foot.hidden=true;until=0;config=null;driverHash="";
}
function groupOf(id){return categories.find(row=>row[2].includes(id))[0]}
function variants(id){return id==="text"?styles:id==="cursor"?pointers:null}
function star(parent,id,refresh){
 const b=ib(parent,"star",e=>{
   e.stopPropagation();favorites.has(id)?favorites.delete(id):favorites.add(id);
   save("stars",[...favorites].join(","));update();if(refresh&&onlyFav)refresh()
 },"Favorite");
 function update(){
   const on=favorites.has(id);
   b.className="ib star"+(on?" starred":"");b.title=on?"Remove from favorites":"Add to favorites";
   b.setAttribute("aria-label",b.title);b.setAttribute("aria-pressed",on)
 }
 update();return b;
}
function home(){
 tool=style="";clear();head.className="home";main.className="library";
 const brand=el("div",head,"brand");
 brand.innerHTML=skyline+'<div class="wordmark"><b>Camel</b><span>MOTION PACK</span></div>';
 const b=ib(brand,"sun",()=>{save("theme",read("theme")==="light"?"dark":"light");theme()},"Theme");b.id="theme";theme();
 const bar=el("div",head,"bar"),search=el("div",bar,"search");
 search.innerHTML=icon("search",15);
 const q=el("input",search);q.type="text";q.placeholder="Search tools and presets";q.value=query;q.setAttribute("aria-label","Search tools and presets");
 const cancel=ib(search,"close",()=>{query=q.value="";q.focus();show()},"Clear search");
 const hint=el("kbd",search,"","/");
 const fav=button(bar,"favorites","",()=>{onlyFav=!onlyFav;show()},"Favorites");
 fav.innerHTML=icon("star",15)+'<span>Favorites</span>';
 const nav=el("nav",head,"tabs");
 const cats=["All",...categories.map(row=>row[0])];
 cats.forEach((name,i)=>{
    const tab=button(nav,"",name,()=>{section=i?name:"";show();tab.scrollIntoView({block:"nearest",inline:"nearest"})});
    tab.dataset.cat=i?name:"";
 });
 q.oninput=()=>{query=q.value;show()};
 function show(){
   main.innerHTML="";cancel.hidden=!query;hint.hidden=!!query;
   fav.classList.toggle("active",onlyFav);fav.setAttribute("aria-pressed",onlyFav);
   nav.querySelectorAll("button").forEach(t=>{t.classList.toggle("active",t.dataset.cat===section);t.setAttribute("aria-pressed",t.dataset.cat===section)});
   const grid=el("div",main,"toolgrid"),match=query.trim().toLowerCase();
   const showTile=(id,s,label)=>{
     const k=s?id+"."+s:id;
     if(onlyFav&&!favorites.has(k))return;
     const row=el("div",grid,"tool");
     const entry=button(row,"entry","",()=>{previousScroll=main.scrollTop;lastPresetScroll=0;openTool(id,s)});
     if(!s)entry.dataset.tool=id;else entry.dataset.result=k;
     entry.innerHTML=glyph(id);
     const name=el("span",entry,"toolname",label);
     if(s)el("small",name,"",names[id]);
     star(row,k,show);
   };
   for(const id of Object.keys(names)){
     if(section&&groupOf(id)!==section)continue;
     if((names[id]+" "+groupOf(id)).toLowerCase().includes(match))showTile(id,"",names[id]);
     const presets=variants(id);
     if(presets&&(match||onlyFav))for(const [s,label] of Object.entries(presets)){
       if(label.toLowerCase().includes(match))showTile(id,s,label)
     }
   }
   if(!grid.childElementCount){
     const empty=el("div",main,"empty");el("strong",empty,"",onlyFav&&!favorites.size?"Save your go-to tools":"No matches");
     el("p",empty,"",onlyFav&&!favorites.size?"Select the star on a tool or preset to keep it here.":"Try a different search or clear your filters.");
     button(empty,"ghost","Show all",()=>{query=q.value=section="";onlyFav=false;show()});
   }
 }
 show();main.scrollTop=previousScroll;
}
function back(){if(style)openTool(tool);else home()}
function openTool(id,s=""){
 clear();main.scrollTop=0;tool=id;style=s;
 const presets=variants(id);
 head.className="subhead";
 ib(head,"back",back,"Back");
 const h=el("div",head,"fill");
 el("small",h,"crumb",s?names[id]:"Camel / "+groupOf(id));
 el("h1",h,"",s?presets[s]:names[id]);
 star(head,s?id+"."+s:id);
 if(presets&&!s){
   main.className="variants";
   const tiles=el("div",main,"tiles");
   for(const [v,n] of Object.entries(presets)){
     const item=el("div",tiles,"choice");
     const t=button(item,"tile"+(id==="cursor"?" pointer":""),"",()=>{lastPresetScroll=main.scrollTop;openTool(id,v)});t.dataset.style=v;
     const demo=el("span",t,"demo");el("span",t,"caption",n);
     if(id==="cursor")demo.innerHTML=pointerSVG(v);else sampleText(demo,v);
     star(item,id+"."+v)
   }
   main.scrollTop=lastPresetScroll;
   return;
 }
 const key=id+"."+s;
 config=optionsFor(tool,s);
 try{const old=JSON.parse(read(key)||"{}");for(const k of Object.keys(config))if(k!=="tool"&&typeof old[k]===typeof config[k]&&k!=="driver")config[k]=old[k]}catch(e){}
 ib(head,"reset",()=>{save(key,"{}");openTool(id,s)},"Reset settings");
 main.className="editor";
 const well=el("div",main,"monitor");
 const scene=el("div",well,"stage"),canvas=el("canvas",scene);
 const preview=createPreview(canvas,config);dispose=preview.stop;
 const strip=el("div",well,"strip");
 const replay=button(strip,"replay","",preview.restart,"Replay example");replay.innerHTML=icon("replay",12)+" Replay";
 if(s){
   const keys=Object.keys(presets),i=keys.indexOf(s);
   const cycle=d=>openTool(id,keys[(i+d+keys.length)%keys.length]);
   ib(strip,"prev",()=>cycle(-1),"Previous preset");
   el("small",strip,"",String(i+1).padStart(2,"0")+" / "+keys.length);
   ib(strip,"next",()=>cycle(1),"Next preset");
 }else el("small",strip,"","Preview");
 const form=el("div",main,"form");
 function redraw(){form.innerHTML="";for(const d of defs[tool])if(!d.show||d.show(config))field(form,d,config,(value,refresh)=>{
   if(d.type==="palette"){config.fromColor=value[0];config.toColor=value[1]}else config[d.id]=value;
   save(key,JSON.stringify(config));preview.restart();
   if(refresh){const driver=config.driver;redraw();if(tool==="hover"){driverHash="";config.driver=driver;poll()}}
 })}
 redraw();foot.hidden=false;
 const status=el("small",foot,"fill",selection);status.id="status";status.setAttribute("role","status");
 if(["sequence","bounce","carousel","pixel"].includes(id))button(foot,"ghost","Remove",()=>run(true));
 const apply=button(foot,"apply","Apply",()=>run(false));apply.insertAdjacentHTML("beforeend",icon("apply",15));
 poll();
}

function field(parent,d,o,change){
 if(d.type==="note"){el("div",parent,"note",d.label);return}
 const line=el("div",parent,"field "+(d.type==="palette"?"swatches":d.type));
 if(d.type==="title"){line.classList.add("divider");el("strong",line,"",d.label);return}
 if(d.label)el("label",line,"",d.label).htmlFor="field-"+d.id;
 if(d.type==="keys"||d.type==="bool"){
   const choices=d.set||{false:"Off",true:"On"};
   const group=el("div",line,"seg"+(d.label?"":" full"));
   for(const k in choices){
     const a=String(o[d.id])===k;
     const b=button(group,a?"on":"",choices[k],()=>change(d.type==="bool"?k==="true":k,true));
     b.setAttribute("aria-pressed",a);
   }
 }else if(d.type==="palette"){
   const pal=el("div",line,"palette");
   for(const pair of swatches)button(pal,"","",()=>change(pair,true),pair.join(" to ")).style.background="linear-gradient(120deg,"+pair.join(",")+")";
 }else if(d.type==="driver"){
   const select=el("select",line);select.id="field-driver";select.add(new Option("Latest cursor",""));select.onchange=()=>change(select.value,false);select.onfocus=()=>poll();
 }else if(d.type==="range"){
   const row=el("span",line,"readout"),num=el("input",row),slider=el("input",line);
   num.type="number";slider.type="range";num.id="field-"+d.id;
   for(const node of [num,slider]){node.setAttribute("aria-label",d.label);node.min=d.min;node.max=d.max;node.step=d.step}
   row.append(document.createTextNode(d.suffix));
   function set(x){slider.value=x;num.value=slider.value;slider.style.setProperty("--pct",100*(+slider.value-d.min)/(d.max-d.min)+"%")}
   set(o[d.id]);slider.oninput=()=>{set(slider.value);change(+slider.value)};
   num.onchange=()=>{set(num.value===""?o[d.id]:num.value);change(+slider.value)};
 }else{
   const n=el("input",line);n.type=d.type;n.id="field-"+d.id;n.value=o[d.id];n.maxLength=70;
   if(n.type==="number"){n.step="any";n.min=-1e12;n.max=1e12}
   n.oninput=()=>change(n.type==="number"?Math.min(1e12,Math.max(-1e12,+n.value)):n.value);
   n.onblur=()=>n.value=o[d.id];
 }
}

let checking=false;
function host(o,callback){
 if(!aeBridge){callback("ERR|Open Camel Motion Pack in After Effects.");return}
 const arg=JSON.stringify(o).replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
 const base=rootPath();
 const init="if(!$.global.cmpReady||typeof $.global.CamelMotionPack!=='function'){$.evalFile(File("+JSON.stringify(base+"/host/main.jsx")+"));$.global.cmpReady=typeof $.global.CamelMotionPack==='function';}";
 aeBridge.evalScript("(function(){"+init+"return $.global.CamelMotionPack("+arg+");})()",r=>callback(String(r||"")));
}
function report(message,kind="",delay=0){
 const st=$("#status");if(!st)return;
 if(delay)until=Date.now()+delay;
 st.textContent=message;st.className="fill "+kind;st.title=message;
}
function poll(){
 if(!config||busy||checking||document.hidden)return;
 checking=true;
 host({tool:"info",detail:tool==="hover"},r=>{
   checking=false;
   let [code,n,fps,comp,cid,...drivers]=r.split("|");
   if(code==="INFO"){
     selection=n+" layer"+(+n===1?"":"s")+" selected";
     const sel=$("#field-driver");
     if(sel&&driverHash!==drivers.join("|")){
       const keep=config.driver;
       driverHash=drivers.join("|");
       sel.options.length=1;
       drivers.forEach(v=>{const i=v.indexOf(":");sel.add(new Option(decodeURIComponent(v.slice(i+1)),v.slice(0,i)))});
       sel.value=keep;if(sel.selectedIndex<0){sel.selectedIndex=0;config.driver=""}
     }
   }else selection=code==="NO_COMP"?"Open a composition":aeBridge?"After Effects unavailable":"Panel preview";
   if(Date.now()>=until&&!busy)report(selection);
 });
}
function run(remove){
 if(!config||busy)return;
 const current=config;busy=true;
 foot.querySelectorAll("button").forEach(b=>b.disabled=true);report("Applying…");
 host({...config,remove},r=>{
   busy=false;foot.querySelectorAll("button").forEach(b=>b.disabled=false);
   if(current!==config)return;
   const success=r.startsWith("OK|");
   report(r.indexOf("|")>0?r.slice(r.indexOf("|")+1):"Check the After Effects connection.",success?"ok":"err",success?3600:7000);
 });
}

document.addEventListener("keydown",e=>{
 if(e.key==="Escape"){
   if(tool)back();else if(query){query="";home()}
 }
 if(e.key==="/"&&!tool&&e.target.tagName!=="INPUT"){e.preventDefault();$(".search input").focus()}
 if(e.key==="Enter"&&e.target.tagName==="INPUT"){
   if(e.target.parentNode.classList.contains("search")){
     const first=$(".entry");if(first)first.click();
   }else e.target.blur();
 }
});
window.addEventListener("focus",poll);
setInterval(poll,1250);
home();
